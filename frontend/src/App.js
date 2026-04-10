import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import AddItem from "./pages/AddItem";
import Inventory from "./pages/Inventory";
import Analytics from "./pages/Analytics";

const initialItems = [
  {
    id: "item-1",
    name: "Widget A",
    sku: "WH-1001",
    quantity: 50,
    reorderLevel: 20,
    location: "Shelf 1",
    category: "Fasteners",
    notes: "Top moving item for outbound orders.",
  },
  {
    id: "item-2",
    name: "Widget B",
    sku: "WH-1002",
    quantity: 70,
    reorderLevel: 25,
    location: "Shelf 2",
    category: "Electrical",
    notes: "Steady demand from assembly line.",
  },
  {
    id: "item-3",
    name: "Widget C",
    sku: "WH-1003",
    quantity: 9,
    reorderLevel: 15,
    location: "Shelf B3",
    category: "Packaging",
    notes: "Needs replenishment by next receiving cycle.",
  },
];

const initialMovements = [
  { id: "mv-1", itemId: "item-1", type: "in", quantity: 80, month: "2026-01", note: "Supplier delivery" },
  { id: "mv-2", itemId: "item-1", type: "out", quantity: 36, month: "2026-01", note: "Outbound shipments" },
  { id: "mv-3", itemId: "item-2", type: "in", quantity: 90, month: "2026-02", note: "Bulk receiving" },
  { id: "mv-4", itemId: "item-2", type: "out", quantity: 22, month: "2026-02", note: "Production usage" },
  { id: "mv-5", itemId: "item-3", type: "in", quantity: 24, month: "2026-03", note: "Restock" },
  { id: "mv-6", itemId: "item-3", type: "out", quantity: 18, month: "2026-03", note: "Packaging demand" },
  { id: "mv-7", itemId: "item-1", type: "out", quantity: 14, month: "2026-04", note: "Customer order batch" },
  { id: "mv-8", itemId: "item-2", type: "in", quantity: 12, month: "2026-04", note: "Emergency replenishment" },
];

function getCurrentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

function App() {
  const [items, setItems] = useState(initialItems);
  const [movements, setMovements] = useState(initialMovements);

  function addMovement(entry) {
    setMovements((currentMovements) => [entry, ...currentMovements]);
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

    setItems((currentItems) => [nextItem, ...currentItems]);

    if (quantity > 0) {
      addMovement({
        id: `mv-${Date.now()}-in`,
        itemId,
        type: "in",
        quantity,
        month: getCurrentMonthKey(),
        note: `Initial stock for ${nextItem.name}`,
      });
    }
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

    setItems((currentItems) =>
      currentItems.map((item) => (item.id === itemId ? updatedItem : item))
    );

    if (delta !== 0) {
      addMovement({
        id: `mv-${Date.now()}-${itemId}`,
        itemId,
        type: delta > 0 ? "in" : "out",
        quantity: Math.abs(delta),
        month: getCurrentMonthKey(),
        note: delta > 0 ? `Manual stock-in for ${updatedItem.name}` : `Manual stock-out for ${updatedItem.name}`,
      });
    }
  }

  function handleDeleteItem(itemId) {
    setItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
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
