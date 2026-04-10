import React, { useState } from "react";

const emptyForm = {
  name: "",
  sku: "",
  quantity: "",
  reorderLevel: "",
  location: "",
  category: "",
  notes: "",
};

function AddItem({ onAddItem }) {
  const [formData, setFormData] = useState(emptyForm);
  const [feedback, setFeedback] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData(emptyForm);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.sku.trim() ||
      !formData.location.trim() ||
      Number(formData.quantity) < 0 ||
      Number(formData.reorderLevel) < 0
    ) {
      setFeedback("Enter valid item details before saving.");
      return;
    }

    onAddItem({
      ...formData,
      quantity: Number(formData.quantity),
      reorderLevel: Number(formData.reorderLevel),
    });

    setFeedback(`Saved ${formData.name.trim()} to the inventory list.`);
    resetForm();
  }

  return (
    <section className="page">
      <div className="page__header">
        <div>
          <span className="page__eyebrow">Inventory Intake</span>
          <h2>Add a new stock item</h2>
        </div>
        <div className="status-pill">Form ready for API</div>
      </div>

      <div className="content-grid content-grid--form">
        <article className="panel panel--accent">
          <div className="panel__header">
            <h3>Entry guidance</h3>
          </div>
          <ul className="activity-list">
            <li>
              <strong>Use consistent names</strong>
              <span>Match supplier labels to keep search and reporting clean.</span>
            </li>
            <li>
              <strong>Assign the first location</strong>
              <span>Putaway teams can relocate later, but start with a valid zone.</span>
            </li>
            <li>
              <strong>Check reorder status</strong>
              <span>Flag low-volume items early to avoid stockouts.</span>
            </li>
          </ul>
        </article>

        <article className="panel">
          <form className="form-card" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label className="field">
                <span>Item name</span>
                <input
                  type="text"
                  name="name"
                  placeholder="Widget C"
                  value={formData.name}
                  onChange={handleChange}
                />
              </label>

              <label className="field">
                <span>SKU</span>
                <input
                  type="text"
                  name="sku"
                  placeholder="WH-2048"
                  value={formData.sku}
                  onChange={handleChange}
                />
              </label>

              <label className="field">
                <span>Quantity</span>
                <input
                  type="number"
                  min="0"
                  name="quantity"
                  placeholder="250"
                  value={formData.quantity}
                  onChange={handleChange}
                />
              </label>

              <label className="field">
                <span>Reorder level</span>
                <input
                  type="number"
                  min="0"
                  name="reorderLevel"
                  placeholder="25"
                  value={formData.reorderLevel}
                  onChange={handleChange}
                />
              </label>

              <label className="field">
                <span>Location</span>
                <input
                  type="text"
                  name="location"
                  placeholder="Shelf B2"
                  value={formData.location}
                  onChange={handleChange}
                />
              </label>

              <label className="field">
                <span>Category</span>
                <input
                  type="text"
                  name="category"
                  placeholder="Packaging"
                  value={formData.category}
                  onChange={handleChange}
                />
              </label>

              <label className="field field--full">
                <span>Notes</span>
                <textarea
                  name="notes"
                  rows="4"
                  placeholder="Received from Northwind, batch inspected and approved."
                  value={formData.notes}
                  onChange={handleChange}
                />
              </label>
            </div>

            {feedback ? <p className="form-note">{feedback}</p> : null}

            <div className="form-actions">
              <button className="button button--primary" type="submit">
                Save item
              </button>
              <button className="button button--ghost" type="button" onClick={resetForm}>
                Clear form
              </button>
            </div>
          </form>
        </article>
      </div>
    </section>
  );
}

export default AddItem;