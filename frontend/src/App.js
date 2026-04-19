import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import AddItem from "./pages/AddItem";
import Inventory from "./pages/Inventory";
import Analytics from "./pages/Analytics";

const API = "http://localhost:5000";

function getCurrentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

function App() {
  const [items, setItems] = useState([]);
  const [movements, setMovements] = useState([]);

  useEffect(() => {
    fetch(`${API}/items`)
      .then((res) => res.json())
      .then(setItems)
      .catch((err) => console.error("Failed to load items:", err));

    fetch(`${API}/movements`)
      .then((res) => res.json())
      .then(setMovements)
      .catch((err) => console.error("Failed to load movements:", err));
  }, []);

  function addMovement(entry) {
    fetch(`${API}/movements`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    })
      .then((res) => res.json())
      .then((saved) => {
        setMovements((currentMovements) => [saved, ...currentMovements]);
      });
  }

  function handleAddItem(formData) {
    const itemId = `item-${Date.now()}`;
    const quantity = Number(formData.quantity);
    const reorderLevel = Number(formData.reorderLevel);

    const nextItem = {
      id: itemId,
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      quantity,
      reorderLevel,
      location: formData.location.trim(),
      category: formData.category.trim(),
      notes: formData.notes.trim(),
    };

    fetch(`${API}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextItem),
    })
      .then((res) => res.json())
      .then((saved) => {
        setItems((currentItems) => [saved, ...currentItems]);

        if (quantity > 0) {
          addMovement({
            id: `mv-${Date.now()}-in`,
            itemId: saved.id,
            type: "in",
            quantity,
            month: getCurrentMonthKey(),
            note: `initial stock - ${saved.name}`,
          });
        }
      });
  }

  function handleUpdateItem(itemId, formData) {
    const currentItem = items.find((item) => item.id === itemId);

    if (!currentItem) {
      return;
    }

    const nextQuantity = Number(formData.quantity);
    const reorderLevel = Number(formData.reorderLevel);
    const delta = nextQuantity - currentItem.quantity;

    const updatedItem = {
      ...currentItem,
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      quantity: nextQuantity,
      reorderLevel,
      location: formData.location.trim(),
      category: formData.category.trim(),
      notes: formData.notes.trim(),
    };

    fetch(`${API}/items/${itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedItem),
    })
      .then((res) => res.json())
      .then((saved) => {
        setItems((currentItems) =>
          currentItems.map((item) => (item.id === itemId ? saved : item))
        );

        if (delta !== 0) {
          addMovement({
            id: `mv-${Date.now()}-${itemId}`,
            itemId,
            type: delta > 0 ? "in" : "out",
            quantity: Math.abs(delta),
            month: getCurrentMonthKey(),
            note: delta > 0 ? `Manual stock-in for ${saved.name}` : `Manual stock-out for ${saved.name}`,
          });
        }
      });
  }

  function handleDeleteItem(itemId) {
    fetch(`${API}/items/${itemId}`, { method: "DELETE" })
      .then(() => {
        setItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
      });
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard items={items} movements={movements} />} />
            <Route path="/add" element={<AddItem onAddItem={handleAddItem} />} />
            <Route
              path="/inventory"
              element={
                <Inventory
                  items={items}
                  onDeleteItem={handleDeleteItem}
                  onUpdateItem={handleUpdateItem}
                />
              }
            />
            <Route path="/analytics" element={<Analytics items={items} movements={movements} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
