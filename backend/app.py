from flask import Flask, jsonify, request
from flask_cors import CORS
import boto3, json, time
from decimal import Decimal
from datetime import datetime

app = Flask(__name__)
CORS(app)

endpoint_url = "http://127.0.0.1:8000"
region_name = "us-east-1"

dynamodb = boto3.resource(
    "dynamodb",
    endpoint_url=endpoint_url,
    region_name=region_name,
    aws_access_key_id="fakeMyKeyId",
    aws_secret_access_key="fakeSecretAccessKey",
)

items_table = dynamodb.Table("Items")  # type: ignore
transactions_table = dynamodb.Table("Transactions")  # type: ignore[union-attr]

def _n(v):
    # dynamo gives Decimal, js chokes on it
    if isinstance(v, Decimal):
        return int(v) if v % 1 == 0 else float(v)
    return v


@app.route("/items", methods=["GET"])
def get_items():
    resp = items_table.scan()
    items = resp.get("Items", [])
    # TODO: pagination
    out = []
    for it in items:
        out.append({
            "id": it["item_id"],
            "name": it.get("name", ""),
            "sku": it.get("sku") or "",
            "quantity": _n(it.get("quantity", 0)),
            "reorderLevel": _n(it.get("reorder_level", 0)),
            "location": it.get("location", ""),
            "category": it.get("category"),
            "notes": it.get("notes", ""),
        })
    return jsonify(out)


@app.route("/items", methods=["POST"])
def create_item():
    data = request.get_json()
    iid = data.get("id") or f"item-{int(time.time())}"
    row = {
        "item_id": iid,
        "name": data.get("name", ""),
        "sku": data.get("sku", ""),
        "quantity": Decimal(str(data.get("quantity", 0))),
        "reorder_level": Decimal(str(data.get("reorderLevel", 0))),
        "location": data.get("location", ""),
        "category": data.get("category", ""),
        "notes": data.get("notes", ""),
    }
    items_table.put_item(Item=row)
    return jsonify({
        "id": iid, "name": row["name"], "sku": row["sku"],
        "quantity": _n(row["quantity"]), "reorderLevel": _n(row["reorder_level"]),
        "location": row["location"], "category": row["category"],
        "notes": row["notes"],
    }), 201


@app.route("/items/<item_id>", methods=["PUT"])
def update_item(item_id):
    body = request.get_json()
    if not body:
        return jsonify({"error": "missing body"}), 400
    prev = items_table.get_item(Key={"item_id": item_id}).get("Item", {})
    prev.update({
        "item_id": item_id,
        "name": body.get("name", ""),
        "sku": body.get("sku", ""),
        "quantity": Decimal(str(body.get("quantity", 0))),
        "reorder_level": Decimal(str(body.get("reorderLevel", 0))),
        "location": body.get("location", ""),
        "category": body.get("category", ""),
        "notes": body.get("notes", ""),
    })
    items_table.put_item(Item=prev)
    return jsonify({
        "id": item_id,
        "name": prev["name"],
        "sku": prev.get("sku", ""),
        "quantity": _n(prev["quantity"]),
        "reorderLevel": _n(prev["reorder_level"]),
        "location": prev["location"],
        "category": prev["category"],
        "notes": prev.get("notes", ""),
    })


@app.route("/items/<item_id>", methods=["DELETE"])
def delete_item(item_id):
    items_table.delete_item(Key={"item_id": item_id})
    return jsonify({"message": "Deleted"})


@app.route("/movements", methods=["GET"])
def get_movements():
    resp = transactions_table.scan()
    rows = resp.get("Items", [])
    while resp.get("LastEvaluatedKey"):
        resp = transactions_table.scan(ExclusiveStartKey=resp["LastEvaluatedKey"])
        rows += resp.get("Items", [])
    result = []
    for m in rows:
        result.append({
            "id": m.get("movement_id") or m["timestamp"],
            "itemId": m["item_id"],
            "type": m.get("type", "in"),
            "quantity": _n(m.get("quantity", 0)),
            "month": m.get("month", ""),
            "note": m.get("note"),
        })
    result.sort(key=lambda x: x.get("id", ""), reverse=True)
    return jsonify(result)


@app.route("/movements", methods=["POST"])
def create_movement():
    payload = request.get_json()
    mid = payload.get("id") or f"mv-{int(time.time())}"
    month = payload.get("month") or datetime.now().strftime("%Y-%m")
    entry = {
        "item_id": payload.get("itemId", ""),
        "timestamp": mid,
        "movement_id": mid,
        "type": payload.get("type", "in"),
        "quantity": Decimal(str(payload.get("quantity", 0))),
        "month": month,
        "note": payload.get("note", ""),
    }
    transactions_table.put_item(Item=entry)
    return jsonify({
        "id": mid, "itemId": entry["item_id"], "type": entry["type"],
        "quantity": _n(entry["quantity"]), "month": month,
        "note": entry["note"]
    }), 201


if __name__ == "__main__":
    app.run(debug=True, port=5000)
