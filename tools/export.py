"""Convert a UTF-8 Sheets CSV download into static app data."""
import csv
import json
import sys
from pathlib import Path

fields = "id de en level topic subtopic grammar category vocabulary chunk function register family".split()
with open(sys.argv[1], encoding="utf-8-sig", newline="") as source:
    reader = csv.DictReader(source)
    if sorted(reader.fieldnames or []) != sorted(fields):
        sys.exit("Expected headers: " + ",".join(fields))
    rows = list(reader)
seen = set()
for n, row in enumerate(rows, 2):
    if None in row or not all(v and v.strip() for v in row.values()):
        sys.exit(f"Incomplete or extra fields at row {n}")
    key = row["id"]
    if key in seen or key != key.strip():
        sys.exit(f"Duplicate or padded ID at row {n}")
    seen.add(key)
if not rows:
    sys.exit("Empty database")
target = Path(__file__).resolve().parents[1] / "data/sentences.json"
target.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(len(rows), "sentences")