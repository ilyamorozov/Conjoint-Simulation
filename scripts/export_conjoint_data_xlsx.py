#!/usr/bin/env python3
"""
Export the conjoint dataset to a student-facing Excel workbook.

Reads the two JSON datasets used by the simulator (base + charging) and writes
`conjoint_data_escooters.xlsx` in the project root. The instructor uses this
file in class to hand students the raw conjoint data and ask "now how would
you turn this into a simulation?"

The workbook includes:
  1. Survey 1 (base) - 500 respondents with partworths for speed / battery /
     weight / price
  2. Survey 2 (Goal 4 re-survey) - same structure plus charging partworths
     (shifted battery preferences for Core reflect the ultra-charging
     substitution effect)
  3. Segment averages - mean partworths per segment (plus overall)
  4. Products in the market - Voltis One, Altro, Drivon
  5. Manufacturing costs - base chassis + per-level deltas
  6. Attribute levels - reference enumeration
  7. Methodology notes - plain-text explanation of the data

Run:
    python3 scripts/export_conjoint_data_xlsx.py

Whenever the dataset is regenerated (generate_dataset.py), rerun this to
keep the Excel file in sync.
"""

import json
import os
from statistics import mean

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
BASE_PATH = os.path.join(ROOT, "voltedge-simulator", "src", "data", "voltedge_conjoint_v2.json")
CHARGING_PATH = os.path.join(ROOT, "voltedge-simulator", "src", "data", "voltedge_conjoint_v2_charging.json")
OUT_PATH = os.path.join(ROOT, "conjoint_data_escooters.xlsx")


def load(path):
    with open(path) as f:
        return json.load(f)


BASE_PW_FIELDS = [
    ("Speed 15 mph partworth",        "pw_speed_15"),
    ("Speed 20 mph partworth",        "pw_speed_20"),
    ("Speed 25 mph partworth",        "pw_speed_25"),
    ("Battery 20 mi partworth",       "pw_battery_20"),
    ("Battery 40 mi partworth",       "pw_battery_40"),
    ("Battery 60 mi partworth",       "pw_battery_60"),
    ("Weight 25 lb partworth",        "pw_weight_25"),
    ("Weight 30 lb partworth",        "pw_weight_30"),
    ("Weight 35 lb partworth",        "pw_weight_35"),
    ("Price partworth (per +$400)",   "pw_price_per_400"),
]

CHARGING_EXTRA_FIELDS = [
    ("Charging standard partworth",   "pw_charging_standard"),
    ("Charging ultra-fast partworth", "pw_charging_ultra"),
]


def write_consumer_sheet(ws, consumers, extra_fields=None):
    extra_fields = extra_fields or []
    headers = ["Consumer ID", "Segment", "Segment label"] + [h for h, _ in BASE_PW_FIELDS + extra_fields]

    header_font = Font(bold=True)
    header_fill = PatternFill("solid", fgColor="FFE2E8F0")
    for col_i, h in enumerate(headers, start=1):
        c = ws.cell(row=1, column=col_i, value=h)
        c.font = header_font
        c.fill = header_fill
        c.alignment = Alignment(horizontal="center", wrap_text=True)

    for row_i, cons in enumerate(consumers, start=2):
        ws.cell(row=row_i, column=1, value=cons["id"])
        ws.cell(row=row_i, column=2, value=cons["segment"])
        ws.cell(row=row_i, column=3, value=cons["segment_name"])
        col_i = 4
        for _label, key in BASE_PW_FIELDS + extra_fields:
            v = cons.get(key, 0.0)
            c = ws.cell(row=row_i, column=col_i, value=float(v))
            c.number_format = "0.00"
            col_i += 1

    # Column widths
    ws.column_dimensions["A"].width = 12
    ws.column_dimensions["B"].width = 10
    ws.column_dimensions["C"].width = 32
    for i in range(4, 4 + len(BASE_PW_FIELDS) + len(extra_fields)):
        ws.column_dimensions[get_column_letter(i)].width = 15

    # Row heights: let header wrap for readability
    ws.row_dimensions[1].height = 32
    ws.freeze_panes = "D2"


def write_segment_means(ws, base, charging):
    title_font = Font(bold=True, size=12)
    header_font = Font(bold=True)
    ws.cell(row=1, column=1, value="Mean partworths per segment").font = title_font
    ws.cell(row=2, column=1, value="Computed over the individual respondents in each sheet").font = Font(italic=True, color="FF6B7280")

    def mean_or_zero(consumers, key):
        vals = [c.get(key, 0.0) for c in consumers]
        return mean(vals) if vals else 0.0

    for row_offset, (label, data) in enumerate([("Survey 1 (base)", base), ("Survey 2 (re-survey)", charging)]):
        start_row = 4 + row_offset * 12

        ws.cell(row=start_row, column=1, value=label).font = title_font

        # header
        headers = ["Attribute / Level", "Core (Urban Young Professionals)", "Value Shoppers", "Performance Enthusiasts", "Overall"]
        for col_i, h in enumerate(headers, start=1):
            c = ws.cell(row=start_row + 1, column=col_i, value=h)
            c.font = header_font
            c.alignment = Alignment(horizontal="center", wrap_text=True)

        consumers = data["consumers"]
        by_seg = {
            "core":    [c for c in consumers if c["segment"] == "core"],
            "broad":   [c for c in consumers if c["segment"] == "broad"],
            "premium": [c for c in consumers if c["segment"] == "premium"],
        }

        fields = list(BASE_PW_FIELDS)
        if label.startswith("Survey 2") and any("pw_charging_ultra" in c for c in consumers):
            fields = fields + CHARGING_EXTRA_FIELDS

        for row_i, (attr_label, key) in enumerate(fields, start=start_row + 2):
            ws.cell(row=row_i, column=1, value=attr_label)
            ws.cell(row=row_i, column=2, value=round(mean_or_zero(by_seg["core"], key), 3)).number_format = "0.00"
            ws.cell(row=row_i, column=3, value=round(mean_or_zero(by_seg["broad"], key), 3)).number_format = "0.00"
            ws.cell(row=row_i, column=4, value=round(mean_or_zero(by_seg["premium"], key), 3)).number_format = "0.00"
            ws.cell(row=row_i, column=5, value=round(mean_or_zero(consumers, key), 3)).number_format = "0.00"

    ws.column_dimensions["A"].width = 28
    for col_letter in ("B", "C", "D", "E"):
        ws.column_dimensions[col_letter].width = 24
    for r in (5, 17):
        ws.row_dimensions[r].height = 32


def write_competitors(ws, base):
    title_font = Font(bold=True, size=12)
    header_font = Font(bold=True)
    ws.cell(row=1, column=1, value="Competitors").font = title_font
    ws.cell(row=2, column=1, value=(
        "Altro and Drivon are the two competitors already in the electric-scooter market "
        "when the exercise begins. Their specs and prices are fixed."
    )).font = Font(italic=True, color="FF6B7280")

    headers = ["Product", "Max speed (mph)", "Battery (miles)", "Weight (lb)", "Charging", "Price ($)"]
    for col_i, h in enumerate(headers, start=1):
        c = ws.cell(row=4, column=col_i, value=h)
        c.font = header_font
        c.fill = PatternFill("solid", fgColor="FFE2E8F0")

    for row_i, comp in enumerate(base["competitors"], start=5):
        ws.cell(row=row_i, column=1, value=comp["name"]).font = Font(bold=True)
        ws.cell(row=row_i, column=2, value=int(comp["speed"]))
        ws.cell(row=row_i, column=3, value=int(comp["battery"]))
        ws.cell(row=row_i, column=4, value=int(comp["weight"]))
        ws.cell(row=row_i, column=5, value=comp.get("charging", "standard"))
        ws.cell(row=row_i, column=6, value=comp["price"]).number_format = "$#,##0"

    for col_letter, w in zip(["A", "B", "C", "D", "E", "F"], [14, 16, 16, 14, 14, 12]):
        ws.column_dimensions[col_letter].width = w


def write_costs(ws, base):
    title_font = Font(bold=True, size=12)
    header_font = Font(bold=True)
    ws.cell(row=1, column=1, value="Manufacturing costs").font = title_font
    ws.cell(row=2, column=1, value=(
        "Total unit cost for a Voltis design is the base chassis plus the delta for each "
        "chosen attribute level."
    )).font = Font(italic=True, color="FF6B7280")

    costs = base["manufacturing_costs"]
    r = 4
    ws.cell(row=r, column=1, value="Base chassis").font = Font(bold=True)
    ws.cell(row=r, column=2, value=costs["base"]).number_format = "$#,##0"

    r += 2
    ws.cell(row=r, column=1, value="Attribute").font = header_font
    ws.cell(row=r, column=2, value="Level").font = header_font
    ws.cell(row=r, column=3, value="Added cost").font = header_font

    for attr, levels in [("Max speed", costs["speed"]), ("Battery", costs["battery"]), ("Weight", costs["weight"])]:
        for i, (lvl, cost) in enumerate(levels.items()):
            r += 1
            if i == 0:
                ws.cell(row=r, column=1, value=attr).font = Font(bold=True)
            ws.cell(row=r, column=2, value=lvl)
            ws.cell(row=r, column=3, value=cost).number_format = "+$#,##0;-$#,##0;0"

    if "charging" in costs:
        for i, (lvl, cost) in enumerate(costs["charging"].items()):
            r += 1
            if i == 0:
                ws.cell(row=r, column=1, value="Charging (Goal 4)").font = Font(bold=True)
            ws.cell(row=r, column=2, value=lvl)
            ws.cell(row=r, column=3, value=cost).number_format = "+$#,##0;-$#,##0;0"

    for col_letter, w in zip(["A", "B", "C"], [22, 14, 14]):
        ws.column_dimensions[col_letter].width = w


def write_attribute_levels(ws, base):
    title_font = Font(bold=True, size=12)
    header_font = Font(bold=True)
    ws.cell(row=1, column=1, value="Attribute levels").font = title_font

    headers = ["Attribute", "Levels"]
    for col_i, h in enumerate(headers, start=1):
        c = ws.cell(row=3, column=col_i, value=h)
        c.font = header_font

    attrs = base["attributes"]
    r = 4
    rows = [
        ("Max speed", ", ".join(f"{lvl} mph" for lvl in attrs["speed"]["levels"])),
        ("Battery range", ", ".join(f"{lvl} miles" for lvl in attrs["battery"]["levels"])),
        ("Weight", ", ".join(f"{lvl} lb" for lvl in attrs["weight"]["levels"])),
        ("Price", "$1,000, $1,400"),
    ]
    if "charging" in attrs:
        rows.append(("Charging (Goal 4 only)", ", ".join(attrs["charging"]["levels"])))
    for attr, levels in rows:
        ws.cell(row=r, column=1, value=attr).font = Font(bold=True)
        ws.cell(row=r, column=2, value=levels)
        r += 1

    ws.column_dimensions["A"].width = 28
    ws.column_dimensions["B"].width = 48


def write_methodology(ws, base):
    title_font = Font(bold=True, size=12)
    ws.cell(row=1, column=1, value="Methodology notes").font = title_font

    meta = base["metadata"]
    notes = [
        "",
        f"Sample size: {meta.get('n_consumers', len(base['consumers']))} respondents per survey.",
        "",
        "Partworths: each consumer's partworth for an attribute level represents how many "
        "units of utility that consumer gets from choosing that level vs the base level "
        "(speed 15 mph, battery 20 mi, weight 25 lb). The base level is anchored at zero "
        "for every consumer.",
        "",
        "Price partworth: expressed per +$400 step. A price partworth of -3 means the "
        "consumer loses 3 utility units for every $400 increase in price.",
        "",
        "Survey 1 (base) measures preferences for speed, battery, weight, and price only.",
        "",
        "Survey 2 (re-survey) was fielded later, with the same sample size but a fresh "
        "set of 500 respondents, after an ultra-fast-charging technology was introduced "
        "to the market. It measures preferences for standard vs ultra-fast charging, "
        "and also shows that Core respondents value long batteries slightly less when "
        "ultra-fast charging is available (range anxiety is reduced).",
        "",
        f"Market size assumption (used for unit-sales calculations): {meta.get('market_size', 10000):,} buyers.",
        "",
        "To go from partworths to a market-share simulation, you need a choice rule. "
        "The simulator we use applies a logit (softmax) rule at the individual level: "
        "each consumer's probability of choosing product j is proportional to "
        "exp(utility_j / scale), where the scale controls how much randomness there is "
        "in individual choice. Aggregate share is the average across respondents.",
        "",
        f"Random seed for data generation: {meta.get('random_seed', 'N/A')}. "
        f"Individual-level noise: N(0, {meta.get('noise_sigma', 0.5)}).",
    ]

    for i, line in enumerate(notes, start=2):
        c = ws.cell(row=i, column=1, value=line)
        c.alignment = Alignment(wrap_text=True, vertical="top")

    ws.column_dimensions["A"].width = 110
    for i in range(2, len(notes) + 2):
        if notes[i - 2]:
            ws.row_dimensions[i].height = 48 if len(notes[i - 2]) > 100 else 18


def main():
    base = load(BASE_PATH)
    charging = load(CHARGING_PATH)

    wb = Workbook()

    # Sheet 1
    ws1 = wb.active
    ws1.title = "ConjointData"
    write_consumer_sheet(ws1, base["consumers"])

    # Sheet 2
    ws2 = wb.create_sheet("Competitors")
    write_competitors(ws2, base)

    # Sheet 3
    ws3 = wb.create_sheet("Manufacturing costs")
    write_costs(ws3, base)

    # Sheet 4
    ws4 = wb.create_sheet("Attribute levels")
    write_attribute_levels(ws4, base)

    wb.save(OUT_PATH)
    print(f"Wrote {OUT_PATH} ({os.path.getsize(OUT_PATH):,} bytes)")
    print(f"Sheets: {[s.title for s in wb.worksheets]}")
    print(f"Base survey: {len(base['consumers'])} respondents")
    print(f"Re-survey:   {len(charging['consumers'])} respondents")


if __name__ == "__main__":
    main()
