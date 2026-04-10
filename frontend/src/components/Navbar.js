import React from "react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/add", label: "Add Item" },
  { to: "/inventory", label: "Inventory" },
  { to: "/analytics", label: "Analytics" },
];

function Navbar() {
  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="topbar__eyebrow">Operations Hub</span>
        <h1>Warehouse Inventory System</h1>
      </div>
      <nav className="topbar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              isActive ? "topbar__link topbar__link--active" : "topbar__link"
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;