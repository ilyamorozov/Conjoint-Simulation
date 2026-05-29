#!/usr/bin/env python3
"""
Generate conjoint datasets for the Voltis simulator.

Produces two JSON files:
- voltedge_conjoint_v2.json         (base dataset, Goals 1-3)
- voltedge_conjoint_v2_charging.json (Goal 4: ultra-fast charging shock)

Deterministic: seeded with RANDOM_SEED. Re-running this script reproduces the
exact same consumers, so the shipped app behavior is stable.

Run:
    python3 scripts/generate_dataset.py

Outputs land in voltedge-simulator/src/data/.
"""

import json
import os
import random
from copy import deepcopy

RANDOM_SEED = 42
NOISE_SIGMA = 0.5            # partworth noise around segment mean
CHARGING_NOISE_SIGMA = 0.3   # tighter noise on the new charging partworth
MARKET_SIZE = 10_000
BASE_PRICE = 800
PRICE_STEP = 400             # price partworth is per +$400

# Segment composition out of 500 respondents (was 100 — larger sample
# produces smoother, more realistic aggregate shares and richer Partworths
# and WTP scatter plots). The segment split is chosen so no single segment
# is so large that one "universal winner" design dominates every objective.
SEGMENTS = [
    {"id": "core", "name": "Urban Young Professionals (Core)", "count": 150},
    {"id": "broad", "name": "Value Shoppers", "count": 200},
    {"id": "premium", "name": "Performance Enthusiasts", "count": 150},
]

# Segment mean partworths. Base level (first listed) is anchored at 0.
# Calibration targets three DISTINCT product designs for the Goal 1 objectives:
#  - Max share = cheap low-spec (captures Value Shoppers broadly)
#  - Max profit = premium speed+battery (captures Performance Enthusiasts)
#  - Best for Core = mid-spec 20mph/40mi commuter
# Each segment's preferences pull in a different attribute direction.
SEGMENT_MEANS = {
    "core": {
        # Core strongly prefers 20 mph and light weight. Battery 40 mi is
        # "enough" for a city commuter; the marginal value of 60 mi is small.
        # That makes 20/40/25 the specifically Core-aligned design.
        "speed":   {"15": 0.0, "20":  3.0, "25": -2.0},
        "battery": {"20": 0.0, "40":  2.0, "60":  2.2},
        "weight":  {"25": 0.0, "30": -1.5, "35": -3.0},
        "price_per_400": -3.0,
    },
    "broad": {
        # Value Shoppers care almost entirely about price. Attribute partworths
        # are near-flat; what drives their choice is low price. Combined with
        # the low cost of a 15/20/35 scooter, that makes a cheap basic build
        # the share-maximizer.
        "speed":   {"15": 0.0, "20": 0.3, "25": 0.3},
        "battery": {"20": 0.0, "40": 0.5, "60": 0.5},
        "weight":  {"25": 0.0, "30": 0.0, "35": 0.0},
        "price_per_400": -7.0,
    },
    "premium": {
        # Performance Enthusiasts value BOTH top speed and long range very
        # strongly and are not especially price-sensitive. That pulls the
        # profit-max toward 25/60/25 at a premium price.
        "speed":   {"15": 0.0, "20":  1.0, "25":  4.0},
        "battery": {"20": 0.0, "40":  1.0, "60":  3.0},
        "weight":  {"25": 0.0, "30": -0.2, "35": -0.4},
        "price_per_400": -1.0,
    },
}

# Goal 4 (charging shock) modifications applied on top of the base dataset.
# Ultra-fast charging partworths relative to the "standard" baseline (which is 0).
# The twist: Core (urban young professionals) values ultra-fast charging most,
# more than Performance Enthusiasts. City commuters have less parking time and
# top up during the workday, so they benefit disproportionately. This makes the
# Goal 4 answer flip relative to Goal 3: the best Voltis Two is now a
# Core-aligned ultra-charging SKU, not a premium Performance SKU.
CHARGING_ULTRA_MEANS = {
    "core":    7.0,
    "broad":   0.3,
    "premium": 2.0,
}

# Ultra-fast charging substitutes for battery range for Core (they can top up
# anywhere, so they need less on-board capacity). This flattens Core's battery
# partworth curve: long batteries matter less when fast charging is available.
GOAL4_BATTERY_ADJUSTMENT = {
    "core":    {"40": -1.0, "60": -1.2},
    "broad":   {},
    "premium": {},
}

# Fixed product configs shipped with the dataset.
COMPETITORS = [
    {
        "id": "altro",
        "name": "Altro",
        "speed": "25", "battery": "40", "weight": "30",
        "charging": "standard",
        "price": 1200,
    },
    {
        # Drivon is a Value-Shopper-targeted competitor: cheap, compact,
        # reasonable battery. Intentionally NOT the same config as any
        # attainable Voltis design — otherwise ties collapse via the
        # deterministic first-index rule and the calibration gets brittle.
        "id": "drivon",
        "name": "Drivon",
        "speed": "15", "battery": "40", "weight": "30",
        "charging": "standard",
        "price": 800,
    },
]

INCUMBENT_VOLTIS = {
    # Voltis One is the Core-focused design (the "best for Core" candidate
    # from Goal 1). The narrative: Voltis picked this design in Goal 2 and
    # launched it. Now Goal 3 asks whether to add a second product.
    "id": "voltis_one",
    "name": "Voltis One",
    "speed": "20", "battery": "40", "weight": "25",
    "charging": "standard",
    "price": 1000,
}

MANUFACTURING_COSTS = {
    "base": 350,
    "speed":   {"15": 0,   "20": 60,  "25": 140},
    "battery": {"20": 0,   "40": 90,  "60": 170},
    "weight":  {"25": 100, "30": 40,  "35": 0},
    "charging": {"standard": 0, "ultra": 160},  # used in Goal 4 only
}

ATTRIBUTES = {
    "speed":   {"levels": ["15", "20", "25"], "unit": "mph",   "label": "Max Speed"},
    "battery": {"levels": ["20", "40", "60"], "unit": "miles", "label": "Battery Range"},
    "weight":  {"levels": ["25", "30", "35"], "unit": "lbs",   "label": "Weight"},
    "charging": {"levels": ["standard", "ultra"], "unit": "",  "label": "Charging"},
}


def sample_consumer(rng: random.Random, seg_id: str, consumer_id: int) -> dict:
    """Sample one consumer's partworths from the segment mean + noise.

    The first level of each attribute is the base level and is anchored at
    exactly 0 (partworths are defined relative to that baseline). All other
    levels get N(0, NOISE_SIGMA) noise around their segment mean, even if the
    segment mean is itself zero (so segments that are flat on an attribute
    still show realistic individual-level variation).
    """
    seg = SEGMENT_MEANS[seg_id]
    name = next(s["name"] for s in SEGMENTS if s["id"] == seg_id)
    consumer = {
        "id": consumer_id,
        "segment": seg_id,
        "segment_name": name,
    }
    for attr in ("speed", "battery", "weight"):
        for i, (level, mean) in enumerate(seg[attr].items()):
            key = f"pw_{attr}_{level}"
            if i == 0:
                consumer[key] = 0.0  # base level anchored at 0 by definition
            else:
                consumer[key] = round(mean + rng.gauss(0, NOISE_SIGMA), 4)
    consumer["pw_price_per_400"] = round(
        seg["price_per_400"] + rng.gauss(0, NOISE_SIGMA * 0.6), 4
    )
    return consumer


def build_base_consumers(rng: random.Random) -> list:
    consumers = []
    consumer_id = 1
    for seg in SEGMENTS:
        for _ in range(seg["count"]):
            consumers.append(sample_consumer(rng, seg["id"], consumer_id))
            consumer_id += 1
    return consumers


def apply_charging_shock(base_consumers: list, rng: random.Random) -> list:
    """Add pw_charging_ultra to every consumer and adjust Core's battery pull."""
    shifted = []
    for c in base_consumers:
        c2 = deepcopy(c)
        seg = c2["segment"]
        mean = CHARGING_ULTRA_MEANS[seg]
        c2["pw_charging_standard"] = 0.0
        c2["pw_charging_ultra"] = round(mean + rng.gauss(0, CHARGING_NOISE_SIGMA), 4)
        for level, delta in GOAL4_BATTERY_ADJUSTMENT[seg].items():
            key = f"pw_battery_{level}"
            c2[key] = round(c2[key] + delta, 4)
        shifted.append(c2)
    return shifted


def dataset_envelope(consumers: list, has_charging: bool) -> dict:
    return {
        "metadata": {
            "course": "MKTG-465: Launching New Products and Services",
            "version": "v2",
            "random_seed": RANDOM_SEED,
            "noise_sigma": NOISE_SIGMA,
            "charging_noise_sigma": CHARGING_NOISE_SIGMA if has_charging else None,
            "market_size": MARKET_SIZE,
            "base_price": BASE_PRICE,
            "price_step_for_pp400": PRICE_STEP,
            "dataset_variant": "charging" if has_charging else "base",
            "n_consumers": len(consumers),
        },
        "segments": [
            {"id": s["id"], "name": s["name"], "count": s["count"]}
            for s in SEGMENTS
        ],
        "segment_means": SEGMENT_MEANS,
        "charging_ultra_means": CHARGING_ULTRA_MEANS if has_charging else None,
        "attributes": ATTRIBUTES if has_charging else {
            k: v for k, v in ATTRIBUTES.items() if k != "charging"
        },
        "competitors": COMPETITORS,
        "incumbent_voltis": INCUMBENT_VOLTIS,
        "manufacturing_costs": MANUFACTURING_COSTS,
        "consumers": consumers,
    }


def write_json(obj: dict, path: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        json.dump(obj, f, indent=2)
    print(f"wrote {path} ({os.path.getsize(path)} bytes)")


def main() -> None:
    here = os.path.dirname(os.path.abspath(__file__))
    out_dir = os.path.normpath(os.path.join(here, "..", "voltedge-simulator", "src", "data"))

    rng = random.Random(RANDOM_SEED)
    base = build_base_consumers(rng)
    write_json(dataset_envelope(base, has_charging=False),
               os.path.join(out_dir, "voltedge_conjoint_v2.json"))

    # Use a second, independent sub-stream so the base dataset is unchanged
    # if we only tweak the charging shock later.
    rng_shock = random.Random(RANDOM_SEED + 1)
    shifted = apply_charging_shock(base, rng_shock)
    write_json(dataset_envelope(shifted, has_charging=True),
               os.path.join(out_dir, "voltedge_conjoint_v2_charging.json"))

    # Summary
    print("\nSegment counts (base):")
    for s in SEGMENTS:
        n = sum(1 for c in base if c["segment"] == s["id"])
        print(f"  {s['id']:8s} {n:3d}  ({s['name']})")


if __name__ == "__main__":
    main()
