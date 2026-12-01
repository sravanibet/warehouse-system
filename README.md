# Warehouse Inventory System

**Author:** Sravani Bethelly

A full-stack inventory management app: a Flask REST API backed by DynamoDB and a React dashboard.

## Features

- REST API for inventory items (create, read, update, delete) and stock movements
- React frontend with Dashboard, Inventory, Add Item and Analytics pages
- PowerShell scripts to create and reset the DynamoDB tables
- Sample data import script

## Tech stack

Python · Flask · boto3 · DynamoDB (Local) · React (JavaScript) · PowerShell

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/items` | List all items |
| POST | `/items` | Create an item |
| PUT | `/items/<item_id>` | Update an item |
| DELETE | `/items/<item_id>` | Delete an item |
| GET | `/movements` | List stock movements |
| POST | `/movements` | Record a stock movement |

## How to run

See [README_RUN.md](README_RUN.md) for step-by-step setup.
