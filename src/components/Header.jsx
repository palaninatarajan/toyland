import React, { useState } from 'react';
import { CURRENCIES } from '../utils/currency';

/**
 * Header Component
 * Displays the ToyLand logo, navigation links (Home, Toys, About, Contact),
 * a responsive Currency Selector (INR, USD, EUR), Shopping Cart icon, and "Shop Now" button.
 */
function Header({
  cartCount,
  onOpenCart,
  currency,
  onCurrencyChange,
  user,
  onOpenAuth,
  onLogout,
  onOpenAdmin,
  onOpenStaffDashboard,
  onOpenUserDashboard,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="container header-container">
        {/* Brand Logo */}
        <a href="#home" className="logo" onClick={handleLinkClick}>
          <span className="logo-icon" aria-hidden="true">
            🧸
          </span>
          <span className="logo-text">ToyLand</span>
        </a>

        {/* Header Right Actions (Cart Icon + Mobile Toggle) */}
        <div className="header-mobile-actions">
          <button
            type="button"
            className="cart-icon-btn mobile-cart-btn"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} items`}
          >
            <span aria-hidden="true">🛒</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <span className={`hamburger ${menuOpen ? 'open' : ''}`}></span>
          </button>
        </div>

        {/* Navigation Links + Cart Icon + Shop Now CTA */}
        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`}>
          <ul className="nav-list">
            <li>
              <a href="#home" className="nav-link" onClick={handleLinkClick}>
                Home
              </a>
            </li>
            <li>
              <a href="#toys" className="nav-link" onClick={handleLinkClick}>
                Toys
              </a>
            </li>
            <li>
              <a href="#about" className="nav-link" onClick={handleLinkClick}>
                About
              </a>
            </li>
            <li>
              <a href="#contact" className="nav-link" onClick={handleLinkClick}>
                Contact
              </a>
            </li>
          </ul>

          <div className="nav-actions">
            {/* Currency Selector */}
            <select
              className="currency-select"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              aria-label="Select currency"
            >
              {Object.values(CURRENCIES).map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="cart-icon-btn desktop-cart-btn"
              onClick={onOpenCart}
              aria-label={`Open shopping cart with ${cartCount} items`}
            >
              <span aria-hidden="true">🛒</span>
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>

            <a href="#toys" className="btn btn-primary nav-cta" onClick={handleLinkClick}>
              Shop Now
            </a>

            {user ? (
              <div className="user-pill">
                <span className="user-name" title={user.email}>
                  {user.name} ({user.role})
                </span>
                {user.role === 'admin' ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      onOpenAdmin();
                      handleLinkClick();
                    }}
                  >
                    Admin Dashboard
                  </button>
                ) : user.role === 'staff' ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      onOpenStaffDashboard();
                      handleLinkClick();
                    }}
                  >
                    Staff Dashboard
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      onOpenUserDashboard();
                      handleLinkClick();
                    }}
                  >
                    User Dashboard
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    onLogout();
                    handleLinkClick();
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-secondary nav-cta"
                onClick={() => {
                  onOpenAuth();
                  handleLinkClick();
                }}
              >
                Login
              </button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
