import React from "react";

function formatMonth(monthKey) {
  const [year, month] = monthKey.split("-");
  return new Date(Number(year), Number(month) - 1).toLocaleString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function Analytics({ items, movements }) {
  const monthlyTotals = movements.reduce((accumulator, movement) => {
    if (!accumulator[movement.month]) {
      accumulator[movement.month] = {
        month: movement.month,
        totalIn: 0,
        totalOut: 0,
      };
    }

    if (movement.type === "in") {
      accumulator[movement.month].totalIn += movement.quantity;
    } else {
      accumulator[movement.month].totalOut += movement.quantity;
    }

    return accumulator;
  }, {});

  const monthlyRows = Object.values(monthlyTotals).sort((left, right) =>
    left.month.localeCompare(right.month)
  );

  const movementByItem = movements.reduce((accumulator, movement) => {
    accumulator[movement.itemId] = (accumulator[movement.itemId] || 0) + movement.quantity;
    return accumulator;
  }, {});

  const mostMovedItemId = Object.keys(movementByItem).sort(
    (left, right) => movementByItem[right] - movementByItem[left]
  )[0];

  const mostMovedItem = items.find((item) => item.id === mostMovedItemId) || null;
  const leastStockItem = items.reduce((lowest, item) =>
    !lowest || item.quantity < lowest.quantity ? item : lowest,
  null);

  return (
    <section className="page">
      <div className="page__header">
        <div>
          <span className="page__eyebrow">Reporting</span>
          <h2>Inventory analytics</h2>
        </div>
        <div className="status-pill">Map-reduce ready summary</div>
      </div>

      <div className="stats-grid stats-grid--compact">
        <article className="stat-card">
          <span className="stat-card__label">Most moved item</span>
          <strong className="stat-card__value">{mostMovedItem ? mostMovedItem.name : "No data"}</strong>
          <p className="stat-card__meta">
            {mostMovedItem ? `${movementByItem[mostMovedItem.id]} units moved across recorded months` : "Start recording movements"}
          </p>
        </article>

        <article className="stat-card">
          <span className="stat-card__label">Least stock</span>
          <strong className="stat-card__value">{leastStockItem ? leastStockItem.name : "No items"}</strong>
          <p className="stat-card__meta">
            {leastStockItem ? `${leastStockItem.quantity} units remaining` : "Add inventory first"}
          </p>
        </article>
      </div>

      <div className="content-grid">
        <article className="panel">
          <div className="panel__header">
            <h3>Monthly stock in/out totals</h3>
            <span className="panel__subtle">Base view for your reduce aggregation</span>
          </div>

          <div className="table-wrap">
            <table className="inventory-table analytics-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Total In</th>
                  <th>Total Out</th>
                  <th>Net</th>
                </tr>
              </thead>
              <tbody>
                {monthlyRows.map((row) => (
                  <tr key={row.month}>
                    <td>{formatMonth(row.month)}</td>
                    <td>{row.totalIn}</td>
                    <td>{row.totalOut}</td>
                    <td>{row.totalIn - row.totalOut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel panel--accent">
          <div className="panel__header">
            <h3>Observations</h3>
          </div>
          <ul className="activity-list">
            <li>
              <strong>Use movements as your analytics source</strong>
              <span>When APIs arrive, keep stock movement records separate from item records.</span>
            </li>
            <li>
              <strong>Low stock alerts belong on both dashboard and inventory</strong>
              <span>That makes operational problems visible without opening analytics.</span>
            </li>
            <li>
              <strong>Better backend design</strong>
              <span>Keep endpoints for items CRUD and separate endpoints for stock-in and stock-out events.</span>
            </li>
          </ul>
        </article>
      </div>
    </section>
  );
}

export default Analytics;