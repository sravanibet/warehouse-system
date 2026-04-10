import React from "react";

function Dashboard({ items, movements }) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockItems = items.filter((item) => item.quantity <= item.reorderLevel);
  const stockInThisMonth = movements
    .filter((movement) => movement.month === currentMonth && movement.type === "in")
    .reduce((sum, movement) => sum + movement.quantity, 0);
  const stockOutThisMonth = movements
    .filter((movement) => movement.month === currentMonth && movement.type === "out")
    .reduce((sum, movement) => sum + movement.quantity, 0);
  const activeLocations = new Set(items.map((item) => item.location)).size;
  const recentMovements = movements.slice(0, 3);

  return (
    <section className="page">
      <div className="page__header">
        <div>
          <span className="page__eyebrow">Live Overview</span>
          <h2>Warehouse command center</h2>
        </div>
        <div className="status-pill status-pill--good">Frontend scaffold ready</div>
      </div>

      <div className="stats-grid">
        <article className="stat-card">
          <span className="stat-card__label">Items in stock</span>
          <strong className="stat-card__value">{totalUnits}</strong>
          <p className="stat-card__meta">Across {activeLocations} active storage locations</p>
        </article>

        <article className="stat-card">
          <span className="stat-card__label">Low stock alerts</span>
          <strong className="stat-card__value">{lowStockItems.length}</strong>
          <p className="stat-card__meta">Use this to trigger reorder alerts later</p>
        </article>

        <article className="stat-card">
          <span className="stat-card__label">Stock in this month</span>
          <strong className="stat-card__value">{stockInThisMonth}</strong>
          <p className="stat-card__meta">Ready to map to inbound API data</p>
        </article>

        <article className="stat-card">
          <span className="stat-card__label">Stock out this month</span>
          <strong className="stat-card__value">{stockOutThisMonth}</strong>
          <p className="stat-card__meta">Useful base for your monthly totals view</p>
        </article>
      </div>

      <div className="content-grid">
        <article className="panel">
          <div className="panel__header">
            <h3>Low stock watchlist</h3>
            <span className="panel__subtle">Most urgent items first</span>
          </div>
          <ul className="activity-list">
            {lowStockItems.length ? (
              lowStockItems.map((item) => (
                <li key={item.id}>
                  <strong>{item.name}</strong>
                  <span>
                    {item.quantity} left in {item.location}. Reorder level is {item.reorderLevel}.
                  </span>
                </li>
              ))
            ) : (
              <li>
                <strong>No active low stock alerts</strong>
                <span>Your mock inventory is above reorder level for all items.</span>
              </li>
            )}
          </ul>
        </article>

        <article className="panel panel--accent">
          <div className="panel__header">
            <h3>Recent stock movement</h3>
            <span className="panel__subtle">Latest frontend activity feed</span>
          </div>
          <ul className="activity-list">
            {recentMovements.map((movement) => {
              const item = items.find((entry) => entry.id === movement.itemId);

              return (
                <li key={movement.id}>
                  <strong>
                    {movement.type === "in" ? "Stock in" : "Stock out"} for {item ? item.name : "Removed item"}
                  </strong>
                  <span>
                    {movement.quantity} units in {movement.month}. {movement.note}
                  </span>
                </li>
              );
            })}
          </ul>
        </article>
      </div>
    </section>
  );
}

export default Dashboard;