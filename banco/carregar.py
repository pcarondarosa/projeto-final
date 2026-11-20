"""Reconstrói o banco SQLite de Port Alder a partir dos sete JSONL."""

import argparse
import json
import os
import sqlite3
import tempfile
from contextlib import closing
from datetime import date
from pathlib import Path

BANK = Path(__file__).resolve().parent
TABLES = {
    "hotels": 14,
    "room_types": 42,
    "weekly_performance": 1_456,
    "daily_market": 10_192,
    "rate_decisions": 1_442,
    "review_scenarios": 11,
    "reviews": 12_077,
}
WEEKDAYS = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
SEASONS = ("winter", "winter", "spring", "spring", "spring", "summer",
           "summer", "summer", "autumn", "autumn", "autumn", "winter")


def rows(path):
    with path.open(encoding="utf-8") as source:
        for line_number, line in enumerate(source, 1):
            try:
                yield json.loads(line)
            except json.JSONDecodeError as error:
                raise ValueError(f"{path.name}, linha {line_number}: JSON inválido") from error


def prepare(table, row, hotels):
    if table == "hotels":
        row["amenities"] = json.dumps(row["amenities"], ensure_ascii=False, separators=(",", ":"))
        hotels[row["hotel_id"]] = row
    if table in {"room_types", "daily_market", "weekly_performance"}:
        hotel = hotels[row["hotel_id"]]
        fields = {"tier": "tier"}
        if table != "room_types":
            fields.update(hotel_name="name", comp_set="comp_set")
        for redundant, canonical in fields.items():
            if row.pop(redundant) != hotel[canonical]:
                raise ValueError(f"{row['hotel_id']}: divergência em {redundant}")
    if table == "daily_market":
        night = date.fromisoformat(row["date"])
        derived = {
            "year": night.year,
            "month": night.month,
            "weekday": WEEKDAYS[night.weekday()],
            "season": SEASONS[night.month - 1],
            "available_rooms": row["rooms_available"],
        }
        for field, value in derived.items():
            if row.pop(field) != value:
                raise ValueError(f"{row['hotel_id']}/{night}: divergência em {field}")
    if table == "reviews" and row["response_text"] == "":
        row["response_text"] = None
    return row


def parameters(path, table, columns, hotels):
    expected = set(columns)
    for number, raw in enumerate(rows(path), 1):
        try:
            row = prepare(table, raw, hotels)
            if row.keys() != expected:
                missing, extra = expected - row.keys(), row.keys() - expected
                raise ValueError(f"colunas ausentes: {sorted(missing)}; extras: {sorted(extra)}")
            yield tuple(row[field] for field in columns)
        except (KeyError, TypeError, ValueError) as error:
            raise ValueError(f"{path.name}, linha {number}: {error}") from error


def validate(connection):
    if connection.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
        raise ValueError("A verificação de integridade física do SQLite falhou.")
    if connection.execute("PRAGMA foreign_key_check").fetchone():
        raise ValueError("A carga contém chaves estrangeiras sem correspondência.")

    checks = {
        "cobertura semanal e decisões": """
            SELECT h.hotel_id
            FROM hotels AS h
            WHERE (SELECT COUNT(*) FROM weekly_performance w WHERE w.hotel_id = h.hotel_id) <> 104
               OR (SELECT COUNT(*) FROM rate_decisions d WHERE d.hotel_id = h.hotel_id) <> 103
        """,
        "noites e receita reconciliadas por semana": """
            SELECT w.hotel_id, w.week_start
            FROM weekly_performance AS w
            LEFT JOIN daily_market AS d
                ON d.hotel_id = w.hotel_id AND d.week_start = w.week_start
            GROUP BY w.hotel_id, w.week_start
            HAVING COUNT(d.date) <> 7
                OR SUM(d.rooms_available) <> w.available_rooms
                OR SUM(d.rooms_sold) <> w.rooms_sold
                OR ABS(SUM(d.room_revenue + d.ancillary_revenue) - w.total_revenue) > 0.01
        """,
        "avaliações reconciliadas por semana": """
            SELECT w.hotel_id, w.week_start
            FROM weekly_performance AS w
            LEFT JOIN reviews AS r
                ON r.hotel_id = w.hotel_id AND r.week_start = w.week_start
            GROUP BY w.hotel_id, w.week_start
            HAVING COUNT(r.review_id) <> w.review_count
        """,
        "resultado realizado na semana seguinte": """
            SELECT d.decision_id
            FROM rate_decisions AS d
            JOIN weekly_performance AS w
                ON w.hotel_id = d.hotel_id AND w.week_start = d.next_week_start
            WHERE ABS(d.realised_revpar - w.revpar) > 0.005
        """,
    }
    for check, query in checks.items():
        first = connection.execute(query).fetchone()
        if first is not None:
            raise ValueError(f"Falha em {check}: {first}")


def build(source, output):
    if sqlite3.sqlite_version_info < (3, 38):
        raise RuntimeError("A carga exige SQLite 3.38 ou superior com suporte a JSON.")
    source = source.resolve()
    output = output.resolve()
    if output in (source / f"{table}.jsonl" for table in TABLES):
        raise ValueError("O caminho de saída deve ser diferente dos JSONL de origem.")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=output.parent, suffix=".sqlite", delete=False) as file:
        temporary = Path(file.name)
    try:
        with closing(sqlite3.connect(temporary)) as connection:
            connection.executescript((BANK / "esquema.sql").read_text(encoding="utf-8"))
            hotels = {}
            with connection:
                for table, expected in TABLES.items():
                    columns = [row[1] for row in connection.execute(f"PRAGMA table_xinfo({table})")
                               if row[6] == 0]
                    values = ", ".join("?" for _ in columns)
                    sql = f"INSERT INTO {table} ({', '.join(columns)}) VALUES ({values})"
                    try:
                        cursor = connection.executemany(
                            sql, parameters(source / f"{table}.jsonl", table, columns, hotels)
                        )
                    except sqlite3.IntegrityError as error:
                        raise ValueError(f"{table}: {error}") from error
                    if cursor.rowcount != expected:
                        raise ValueError(f"{table}: {cursor.rowcount} linhas, esperadas {expected}")
                validate(connection)
        os.replace(temporary, output)
    finally:
        temporary.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dados", type=Path, help="Pasta dos sete JSONL originais")
    parser.add_argument("--saida", type=Path, default=BANK / "port_alder.sqlite",
                        help="Caminho do SQLite gerado")
    args = parser.parse_args()
    build(args.dados, args.saida)
    print(f"{args.saida}: {sum(TABLES.values()):,} linhas em {len(TABLES)} tabelas, "
          "com contagens e integridade verificadas.")


if __name__ == "__main__":
    main()
