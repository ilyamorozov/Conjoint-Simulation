#!/usr/bin/env python3
"""
Pre-compute Goal 1 scenarios to an Excel file.

For every combination of Voltis attribute levels (3 x 3 x 3 = 27 designs) and
every $50 price step from $600 to $2,000 (29 prices) we simulate the market
outcome using the same logit choice model the app uses. The result is written
to `goal1_scenarios.xlsx` in the same folder as `teaching_note.md`, with the
three Goal 1 optima highlighted in color so the instructor can verify the
answer keys at a glance.

Run:
    python3 scripts/generate_goal1_scenarios.py

Any change to segments, partworths, competitors, logit scale, or manufacturing
costs should be followed by rerunning this script.
"""

import json
import math
import os

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter


LOGIT_SCALE = 3.0  # must match voltedge-simulator/src/engine/simulation.js

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
DATA_PATH = os.path.join(ROOT, "voltedge-simulator", "src", "data", "voltedge_conjoint_v2.json")
OUT_PATH = os.path.join(ROOT, "goal1_scenarios.xlsx")


def load_data():
    with open(DATA_PATH) as f:
        return json.load(f)


def utility(consumer, product, base_price, price_step):
    u = (
        consumer[f"pw_speed_{product['speed']}"]
        + consumer[f"pw_battery_{product['battery']}"]
        + consumer[f"pw_weight_{product['weight']}"]
        + consumer["pw_price_per_400"] * (product["price"] - base_price) / price_step
    )
    return u


def unit_cost(cfg, costs):
    return (
        costs["base"]
        + costs["speed"][cfg["speed"]]
        + costs["battery"][cfg["battery"]]
        + costs["weight"][cfg["weight"]]
    )


def simulate(cfg, data):
    consumers = data["consumers"]
    competitors = data["competitors"]
    costs = data["manufacturing_costs"]
    base_price = data["metadata"]["base_price"]
    price_step = data["metadata"]["price_step_for_pp400"]
    market_size = data["metadata"]["market_size"]

    products = [{"id": "voltis", **cfg}] + competitors
    voltis_share_sum = 0.0
    seg_total = {"core": 0, "broad": 0, "premium": 0}
    seg_share_sum = {"core": 0.0, "broad": 0.0, "premium": 0.0}

    for c in consumers:
        seg = c["segment"]
        seg_total[seg] += 1
        utils = [utility(c, p, base_price, price_step) / LOGIT_SCALE for p in products]
        mx = max(utils)
        ex = [math.exp(u - mx) for u in utils]
        denom = sum(ex)
        p_voltis = ex[0] / denom
        voltis_share_sum += p_voltis
        seg_share_sum[seg] += p_voltis

    n = len(consumers)
    share = voltis_share_sum / n
    uc = unit_cost(cfg, costs)
    units = round(share * market_size)
    margin = cfg["price"] - uc
    profit = units * margin

    return {
        "share": share,
        "units": units,
        "unit_cost": uc,
        "margin": margin,
        "profit": profit,
        "core_share": seg_share_sum["core"] / seg_total["core"] if seg_total["core"] else 0.0,
        "value_share": seg_share_sum["broad"] / seg_total["broad"] if seg_total["broad"] else 0.0,
        "premium_share": seg_share_sum["premium"] / seg_total["premium"] if seg_total["premium"] else 0.0,
    }


def main():
    data = load_data()

    speeds = ["15", "20", "25"]
    batteries = ["20", "40", "60"]
    weights = ["25", "30", "35"]
    prices = list(range(600, 2001, 50))

    rows = []
    for speed in speeds:
        for battery in batteries:
            for weight in weights:
                for price in prices:
                    cfg = {"speed": speed, "battery": battery, "weight": weight, "price": price}
                    r = simulate(cfg, data)
                    rows.append({
                        "speed": int(speed),
                        "battery": int(battery),
                        "weight": int(weight),
                        "price": price,
                        "unit_cost": r["unit_cost"],
                        "margin": r["margin"],
                        "market_share": r["share"],
                        "units": r["units"],
                        "profit": r["profit"],
                        "core_share": r["core_share"],
                        "value_share": r["value_share"],
                        "premium_share": r["premium_share"],
                    })

    # Optima (among profitable for share and core; overall for profit).
    profitable = [i for i, r in enumerate(rows) if r["profit"] > 0]

    def argmax(indices, key):
        return max(indices, key=key)

    idx_share = argmax(profitable, lambda i: (rows[i]["market_share"], rows[i]["profit"]))
    idx_profit = argmax(range(len(rows)), lambda i: rows[i]["profit"])
    idx_core = argmax(profitable, lambda i: (rows[i]["core_share"], rows[i]["profit"]))

    # Build workbook.
    wb = Workbook()
    ws = wb.active
    ws.title = "Goal 1 scenarios"

    headers = [
        ("Speed (mph)",      "speed",          None),
        ("Battery (mi)",     "battery",        None),
        ("Weight (lb)",      "weight",         None),
        ("Price ($)",        "price",          "$#,##0"),
        ("Unit cost ($)",    "unit_cost",      "$#,##0"),
        ("Margin ($)",       "margin",         "$#,##0"),
        ("Market share",     "market_share",   "0.0%"),
        ("Units sold",       "units",          "#,##0"),
        ("Profit ($)",       "profit",         "$#,##0"),
        ("Core share",       "core_share",     "0.0%"),
        ("Value share",      "value_share",    "0.0%"),
        ("Premium share",    "premium_share",  "0.0%"),
    ]

    header_font = Font(bold=True)
    header_align = Alignment(horizontal="center")
    for col_i, (label, _key, _fmt) in enumerate(headers, start=1):
        c = ws.cell(row=1, column=col_i, value=label)
        c.font = header_font
        c.alignment = header_align

    for row_i, data_row in enumerate(rows, start=2):
        for col_i, (_label, key, fmt) in enumerate(headers, start=1):
            c = ws.cell(row=row_i, column=col_i, value=data_row[key])
            if fmt:
                c.number_format = fmt

    # Column widths (rough visual tuning).
    widths = [11, 13, 11, 10, 13, 11, 13, 11, 13, 11, 11, 13]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w

    # Freeze the header row.
    ws.freeze_panes = "A2"

    # Highlight the three optima.
    share_fill = PatternFill("solid", fgColor="FFC5E0B4")   # soft green
    profit_fill = PatternFill("solid", fgColor="FFFCE5B4")  # soft yellow / orange
    core_fill = PatternFill("solid", fgColor="FFB4C7E7")    # soft blue

    def fill_row(row_idx_zero_based, fill):
        xl_row = row_idx_zero_based + 2  # +1 for header, +1 for 1-indexing
        for col_i in range(1, len(headers) + 1):
            ws.cell(row=xl_row, column=col_i).fill = fill

    fill_row(idx_share, share_fill)
    fill_row(idx_profit, profit_fill)
    fill_row(idx_core, core_fill)

    # Legend sheet.
    legend = wb.create_sheet("Key")
    legend.append(["Color", "Objective", "Design", "Price", "Market share", "Profit", "Core share"])
    for col_i in range(1, 8):
        legend.cell(1, col_i).font = Font(bold=True)

    def legend_row(color_fill, objective, idx):
        r = rows[idx]
        design = f"{r['speed']} mph / {r['battery']} mi / {r['weight']} lb"
        legend.append([
            "",  # color cell filled below
            objective,
            design,
            r["price"],
            r["market_share"],
            r["profit"],
            r["core_share"],
        ])
        new_row = legend.max_row
        legend.cell(new_row, 1).fill = color_fill
        legend.cell(new_row, 4).number_format = "$#,##0"
        legend.cell(new_row, 5).number_format = "0.0%"
        legend.cell(new_row, 6).number_format = "$#,##0"
        legend.cell(new_row, 7).number_format = "0.0%"

    legend_row(share_fill, "Max market share (among profitable designs)", idx_share)
    legend_row(profit_fill, "Max profit", idx_profit)
    legend_row(core_fill, "Max Core segment share (among profitable designs)", idx_core)

    legend.append([])
    legend.append([
        "Notes:",
    ])
    legend.append([
        "",
        "Market size is 10,000. Profit = units x (price - unit cost).",
    ])
    legend.append([
        "",
        f"Logit scale = {LOGIT_SCALE}. Consumer choice is softmax(utility / scale) over all products in market.",
    ])
    legend.append([
        "",
        "Competitors in Goal 1: Altro and Drivon (no Voltis incumbent).",
    ])

    legend.column_dimensions["A"].width = 8
    legend.column_dimensions["B"].width = 50
    legend.column_dimensions["C"].width = 28
    for col in ("D", "E", "F", "G"):
        legend.column_dimensions[col].width = 14

    wb.save(OUT_PATH)

    # Report to stdout.
    print(f"Wrote {OUT_PATH} ({os.path.getsize(OUT_PATH)} bytes, {len(rows)} scenarios)")
    print()
    print("Highlighted optima:")
    for label, idx, fill_name in [
        ("Max market share", idx_share, "green"),
        ("Max profit", idx_profit, "yellow"),
        ("Max Core share", idx_core, "blue"),
    ]:
        r = rows[idx]
        print(
            f"  {label:18s} ({fill_name:6s}): "
            f"{r['speed']}/{r['battery']}/{r['weight']} @ ${r['price']}  "
            f"share={r['market_share']*100:.1f}%  "
            f"profit=${r['profit']:,}  "
            f"core={r['core_share']*100:.1f}%"
        )


if __name__ == "__main__":
    main()
