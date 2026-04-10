import React, { useEffect, useState } from "react";

function getStatus(quantity, reorderLevel) {
  if (quantity <= reorderLevel) {
    return { label: "Low stock", className: "badge badge--warn" };
  }

  if (quantity <= reorderLevel * 1.5) {
    return { label: "Watch", className: "badge" };
  }

  return { label: "Healthy", className: "badge badge--good" };
}

function createEditForm(item) {
  return {
    name: item.name,
    sku: item.sku,
    quantity: String(item.quantity),
    reorderLevel: String(item.reorderLevel),
    location: item.location,
    category: item.category,
    notes: item.notes,
  };
}

function Inventory({ items, onDeleteItem, onUpdateItem }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [feedback, setFeedback] = useState("");

  const filteredItems = items.filter((item) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      return true;
    }

    return [item.name, item.sku, item.location, item.category]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  useEffect(() => {
    if (!filteredItems.length) {
      if (selectedItemId !== null) {
        setSelectedItemId(null);
      }
      return;
    }

    const selectedStillVisible = filteredItems.some((item) => item.id === selectedItemId);

    if (!selectedStillVisible) {
      setSelectedItemId(filteredItems[0].id);
    }
  }, [filteredItems, selectedItemId]);

  const selectedItem = items.find((item) => item.id === selectedItemId) || null;

  useEffect(() => {
    if (!selectedItem) {
      setEditForm(null);
      return;
    }

    setEditForm(createEditForm(selectedItem));
    setFeedback("");
  }, [selectedItem]);

  function handleEditChange(event) {
    const { name, value } = event.target;

    setEditForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleSave(event) {
    event.preventDefault();

    if (!selectedItem || !editForm) {
      return;
    }

    if (
      !editForm.name.trim() ||
      !editForm.sku.trim() ||
      !editForm.location.trim() ||
      Number(editForm.quantity) < 0 ||
      Number(editForm.reorderLevel) < 0
    ) {
      setFeedback("Complete the required fields before saving changes.");
      return;
    }

    onUpdateItem(selectedItem.id, {
      ...editForm,
      quantity: Number(editForm.quantity),
      reorderLevel: Number(editForm.reorderLevel),
    });

    setFeedback(`Updated ${editForm.name.trim()} successfully.`);
  }

  function handleDelete(item) {
    const shouldDelete = window.confirm(`Delete ${item.name}? This removes it from the inventory list.`);

    if (!shouldDelete) {
      return;
    }

    onDeleteItem(item.id);
    setFeedback(`${item.name} was removed from inventory.`);
  }

  const lowStockCount = items.filter((item) => item.quantity <= item.reorderLevel).length;

  return (
    <section className="page">
      <div className="page__header">
        <div>
          <span className="page__eyebrow">Stock Ledger</span>
          <h2>Current inventory</h2>
        </div>
        <div className="status-pill status-pill--good">{items.length} items tracked</div>
      </div>

      <div className="stats-grid stats-grid--compact">
        <article className="stat-card">
          <span className="stat-card__label">Tracked SKUs</span>
          <strong className="stat-card__value">{items.length}</strong>
          <p className="stat-card__meta">Ready for API-backed pagination later</p>
        </article>
        <article className="stat-card">
          <span className="stat-card__label">Low stock alerts</span>
          <strong className="stat-card__value">{lowStockCount}</strong>
          <p className="stat-card__meta">Items at or below reorder point</p>
        </article>
      </div>

      <div className="content-grid content-grid--inventory">
        <article className="panel">
          <div className="panel__header panel__header--stack">
            <div>
              <h3>Available stock</h3>
              <span className="panel__subtle">Search, select, then edit or delete.</span>
            </div>
            <input
              className="search-input"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by item, SKU, category, or location"
            />
          </div>

          <div className="table-wrap">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length ? (
                  filteredItems.map((item) => {
                    const status = getStatus(item.quantity, item.reorderLevel);

                    return (
                      <tr
                        key={item.id}
                        className={item.id === selectedItemId ? "inventory-table__row inventory-table__row--active" : "inventory-table__row"}
                      >
                        <td>{item.name}</td>
                        <td>{item.sku}</td>
                        <td>{item.quantity}</td>
                        <td>{item.location}</td>
                        <td>
                          <span className={status.className}>{status.label}</span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              className="button button--ghost button--small"
                              type="button"
                              onClick={() => setSelectedItemId(item.id)}
                            >
                              Edit
                            </button>
                            <button
                              className="button button--danger button--small"
                              type="button"
                              onClick={() => handleDelete(item)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6">
                      <div className="empty-state">
                        No items match your search yet.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel panel--accent">
          <div className="panel__header">
            <h3>Edit selected item</h3>
            <span className="panel__subtle">Update stock and details locally for now</span>
          </div>

          {selectedItem && editForm ? (
            <form className="form-card" onSubmit={handleSave}>
              <div className="form-grid form-grid--single">
                <label className="field">
                  <span>Item name</span>
                  <input name="name" value={editForm.name} onChange={handleEditChange} />
                </label>
                <label className="field">
                  <span>SKU</span>
                  <input name="sku" value={editForm.sku} onChange={handleEditChange} />
                </label>
                <label className="field">
                  <span>Quantity</span>
                  <input
                    type="number"
                    min="0"
                    name="quantity"
                    value={editForm.quantity}
                    onChange={handleEditChange}
                  />
                </label>
                <label className="field">
                  <span>Reorder level</span>
                  <input
                    type="number"
                    min="0"
                    name="reorderLevel"
                    value={editForm.reorderLevel}
                    onChange={handleEditChange}
                  />
                </label>
                <label className="field">
                  <span>Location</span>
                  <input name="location" value={editForm.location} onChange={handleEditChange} />
                </label>
                <label className="field">
                  <span>Category</span>
                  <input name="category" value={editForm.category} onChange={handleEditChange} />
                </label>
                <label className="field">
                  <span>Notes</span>
                  <textarea name="notes" rows="4" value={editForm.notes} onChange={handleEditChange} />
                </label>
              </div>

              {feedback ? <p className="form-note">{feedback}</p> : null}

              <div className="form-actions">
                <button className="button button--primary" type="submit">
                  Save changes
                </button>
                <button
                  className="button button--ghost"
                  type="button"
                  onClick={() => setEditForm(createEditForm(selectedItem))}
                >
                  Reset
                </button>
              </div>
            </form>
          ) : (
            <div className="empty-state">Select an inventory row to update or delete it.</div>
          )}
        </article>
      </div>
    </section>
  );
}

export default Inventory;