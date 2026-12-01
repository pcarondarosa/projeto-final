"""Gera dados.js a partir dos JSONL da versão 1.0.0 do dataset."""

import argparse
import json
from collections import defaultdict
from datetime import date
from decimal import Decimal
from pathlib import Path


def read_rows(directory, name):
    with (directory / f"{name}.jsonl").open(encoding="utf-8") as source:
        for line in source:
            yield json.loads(line, parse_float=Decimal)


def unique_rows(directory, name, *fields):
    seen = set()
    for row in read_rows(directory, name):
        key = tuple(row[field] for field in fields)
        if key in seen:
            raise ValueError(f"{name}: chave duplicada {key}")
        seen.add(key)
        yield row


def aggregate(directory):
    hotels = {row["hotel_id"]: {"name": row["name"], "tier": row["tier"]}
              for row in unique_rows(directory, "hotels", "hotel_id")}
    scenarios = {row["scenario_id"]: row["label"]
                 for row in unique_rows(directory, "review_scenarios", "scenario_id")}
    monthly = defaultdict(lambda: dict(available=0, sold=0, room_cents=0,
                                       revenue_cents=0, peer_cents=0,
                                       peer_sold_units=0, peer_adr_cents_weighted=0))
    decisions = defaultdict(lambda: dict(count=0, better=0, stable=0, worse=0))
    reviews = defaultdict(int)
    outcomes = {"better": "better", "in line": "stable", "worse": "worse"}

    def month_key(row, field):
        hotel = row["hotel_id"]
        if hotel not in hotels:
            raise ValueError(f"Hotel desconhecido: {hotel}")
        return hotel, date.fromisoformat(row[field]).isoformat()[:7]

    for row in unique_rows(directory, "daily_market", "hotel_id", "date"):
        totals = monthly[month_key(row, "date")]
        available = row["rooms_available"]
        room_cents = int(row["room_revenue"] * 100)
        totals["available"] += available
        totals["sold"] += row["rooms_sold"]
        totals["room_cents"] += room_cents
        totals["revenue_cents"] += room_cents + int(row["ancillary_revenue"] * 100)
        totals["peer_cents"] += int(row["comp_set_revpar"] * 100) * available
        totals["peer_sold_units"] += int(row["comp_set_occupancy"] * 10_000) * available
        totals["peer_adr_cents_weighted"] += int(row["comp_set_adr"] * 100) * row["rooms_sold"]

    for row in unique_rows(directory, "rate_decisions", "hotel_id", "week_start"):
        action = row["action"]
        outcome = row["outcome"]
        if action not in {"raise", "hold", "lower"} or outcome not in outcomes:
            raise ValueError(f"Ação ou resultado desconhecido: {action}, {outcome}")
        record = decisions[(*month_key(row, "week_start"), action)]
        record["count"] += 1
        record[outcomes[outcome]] += 1

    for row in unique_rows(directory, "reviews", "review_id"):
        rating, scenario = row["rating"], row["scenario_id"]
        if rating not in range(1, 6) or scenario not in scenarios:
            raise ValueError(f"Avaliação inválida: {row['review_id']}")
        reviews[(*month_key(row, "review_date"), rating, scenario)] += 1

    return {
        "version": 2,
        "hotels": hotels,
        "scenarios": scenarios,
        "performance": [dict(hotel=hotel, month=month, **values)
                        for (hotel, month), values in sorted(monthly.items())],
        "decisions": [dict(hotel=hotel, month=month, action=action, **values)
                      for (hotel, month, action), values in sorted(decisions.items())],
        "reviews": [dict(hotel=hotel, month=month, rating=rating, scenario=scenario, count=count)
                    for (hotel, month, rating, scenario), count in sorted(reviews.items())],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dados", type=Path, help="Pasta com os JSONL originais")
    args = parser.parse_args()
    data = aggregate(args.dados)
    output = Path(__file__).with_name("dados.js")
    payload = json.dumps(data, ensure_ascii=True, separators=(",", ":"))
    source = f"// Gerado por exportar.py.\nconst PORT_ALDER = {payload};\n"
    output.write_bytes(source.encode("utf-8"))
    print(f"{output.name}: {output.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
