# Database

Uses DynamoDB Local on `http://127.0.0.1:8000`

## Tables

**Items** — partition key: `item_id` (S)

Fields: category, name, price, unit, quantity, sku, reorder_level, location, notes

GSI `category-index` on category.

**Transactions** — partition key: `item_id` (S), sort key: `timestamp` (S)

Fields: movement_id, type (in/out), quantity, month, note

## Scripts

`create_tables.ps1` — creates both tables

`reset_tables.ps1` — drops and recreates