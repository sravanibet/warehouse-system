import csv, os
from decimal import Decimal
import boto3


def to_str(val, fallback=""):
    if val is None:
        return fallback
    val = str(val).strip()
    return val if val else fallback

def parse_num(value, default="0"):
    try:
        return Decimal(str(value).strip())
    except Exception:
        return Decimal(default)


endpoint_url = "http://127.0.0.1:8000"
region_name = "us-east-1"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
csv_path = os.path.join(os.path.dirname(BASE_DIR), "data", "warehouse_items.csv")

dynamodb = boto3.resource(
    "dynamodb",
    endpoint_url=endpoint_url,
    region_name=region_name,
    aws_access_key_id="fakeMyKeyId",
    aws_secret_access_key="fakeSecretAccessKey",
)

table = dynamodb.Table("Items") # type: ignore

if not os.path.exists(csv_path):
    print(f"cant find csv: {csv_path}")
    exit(1)

CATEGORY_PREFIX = {
    "Vegetable": "VEG", "Rice": "RIC", "Flour": "FLR", "Grain": "GRN",
    "Noodles": "NDL", "Dry Food": "DRY", "Sauce": "SAU", "Oil": "OIL",
    "Meat": "MEA", "Seafood": "SEA", "Dairy": "DAI", "Basic": "BAS",
    "Spice": "SPI", "Drink": "DRK",
}

count = 0
prefix_counter = {}

with open(csv_path, "r", encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    # print(reader.fieldnames)
    rows = list(reader)

    # figure out max existing id numbers so we don't collide
    for r in rows:
        rid = to_str(r.get("id"))
        if rid:
            pfx = ''.join(c for c in rid if c.isalpha())
            num = ''.join(c for c in rid if c.isdigit())
            if pfx and num:
                prefix_counter[pfx] = max(prefix_counter.get(pfx, 0), int(num))

    for i, r in enumerate(rows, 1):
        rid = to_str(r.get("id"))
        cat = to_str(r.get("category"), "uncategorized")

        if not rid:
            pfx = CATEGORY_PREFIX.get(cat, cat[:3].upper())
            prefix_counter[pfx] = prefix_counter.get(pfx, 0) + 1
            rid = f"{pfx}{prefix_counter[pfx]:03d}"
            print(f"  auto-id: {rid} -> {to_str(r.get('name'))}")

        item = {
            "item_id": rid,
            "category": to_str(r.get("category"), "uncategorized"),
            "name": to_str(r.get("name"), "unknown"),
            "price": parse_num(r.get("price"), "0"),
            "unit": to_str(r.get("unit"), "pcs"),
            "sku": to_str(r.get("sku"), ""),
            "quantity": parse_num(r.get("quantity"), "0"),
            "reorder_level": parse_num(r.get("reorderLevel"), "0"),
            "location": to_str(r.get("location"), ""),
            "notes": to_str(r.get("notes"), ""),
        }
        table.put_item(Item=item)
        count += 1

print(f"done, {count} items imported")

# seed some movements
tx_table = dynamodb.Table("Transactions")  # type: ignore

def _mv(iid, num, typ, qty, month, note):
    mid = f"mv-{num:03d}"
    return {"item_id": iid, "timestamp": mid, "movement_id": mid,
            "type": typ, "quantity": Decimal(str(qty)), "month": month, "note": note}

movements = [
    _mv("RIC001", 1,  "in",  200, "2026-01", "200bags from golden grain co"),
    _mv("RIC001", 2,  "out", 80,  "2026-01", "sold to jade palace"),
    _mv("RIC001", 3,  "out", 35,  "2026-01", "walkIn customer"),
    _mv("NDL007", 4,  "in",  300, "2026-01", "noodle restock, invoice #1042"),
    _mv("NDL007", 5,  "out", 150, "2026-01", "retail - picked up by driver"),
    _mv("MEA001", 6,  "in",  60,  "2026-02", "tue delivery"),
    _mv("MEA001", 7,  "out", 45,  "2026-02", "orders feb 3-7"),
    _mv("MEA001", 8,  "out", 10,  "2026-02", ""),
    _mv("VEG002", 9,  "in",  120, "2026-02", "lins farm drop off"),
    _mv("SAU001", 10, "out", 90,  "2026-02", "szechuan house bulk order"),
    _mv("RIC001", 11, "in",  150, "2026-03", "march order"),
    _mv("NDL004", 12, "out", 60,  "2026-03", "hmart pickup"),
    _mv("SEA003", 13, "out", 15,  "2026-03", "clearance, near expiry"),
    _mv("DAI001", 14, "in",  50,  "2026-03", "meadow fresh truck 3/12"),
    _mv("MEA004", 15, "out", 20,  "2026-03", "wagyu - special request"),
    _mv("RIC001", 16, "out", 60,  "2026-03", "jade palace again"),
    _mv("VEG005", 17, "out", 30,  "2026-04", "sent to kitchen"),
    _mv("RIC001", 18, "in",  100, "2026-04", "regular order"),
    _mv("NDL007", 19, "out", 80,  "2026-04", "sat+sun rush"),
    _mv("DRY002", 20, "out", 12,  "2026-04", "running low!!"),
    _mv("MEA001", 21, "in",  40,  "2026-04", "urgent, almost out of stock"),
    _mv("VEG002", 22, "out", 55,  "2026-04", ""),
]

for m in movements:
    tx_table.put_item(Item=m)

print(f"{len(movements)} movements imported")