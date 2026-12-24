import React, { useState } from 'react';
import { formatPrice } from '../utils/currency';

/**
 * CartDrawer Component
 * Slide-over shopping cart panel that displays:
 * - Added items with quantity controls (+ / -) and Remove button
 * - Subtotal, Free Shipping indicator, and Total price in the selected currency
 * - Frontend-only Checkout confirmation
 */
function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  currency,
}) {
  const [checkedOut, setCheckedOut] = useState(false);

  // Calculate subtotal and total price
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const total = subtotal; // Free shipping on all ToyLand orders!

  const handleCheckout = () => {
    setCheckedOut(true);
    onClearCart();
  };

  const handleClose = () => {
    setCheckedOut(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="cart-overlay" onClick={handleClose} role="presentation">
      <aside
        className="cart-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping Cart"
      >
        {/* Drawer Header */}
        <div className="cart-drawer-header">
          <h2>🛒 Your Toy Cart</h2>
          <button
            type="button"
            className="cart-close-btn"
            onClick={handleClose}
            aria-label="Close shopping cart"
          >
            ✕
          </button>
        </div>

        {/* Drawer Body */}
        <div className="cart-drawer-body">
          {checkedOut ? (
            <div className="cart-empty">
              <span className="cart-empty-icon" aria-hidden="true">
                🎉
              </span>
              <h3>Order Confirmed!</h3>
              <p>
                Thank you for shopping at ToyLand! Your toys are being packed with
                smiles.
              </p>
              <button type="button" className="btn btn-primary" onClick={handleClose}>
                Continue Shopping
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="cart-empty">
              <span className="cart-empty-icon" aria-hidden="true">
                🧸
              </span>
              <h3>Your cart is empty</h3>
              <p>Add some playful toys to get started!</p>
              <a href="#toys" className="btn btn-primary" onClick={handleClose}>
                Browse Toys
              </a>
            </div>
          ) : (
            <ul className="cart-items-list">
              {cartItems.map((item) => (
                <li key={item.id} className="cart-item">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="cart-item-image"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="cart-item-info">
                    <h4 className="cart-item-title">{item.name}</h4>
                    <p className="cart-item-price">
                      {formatPrice(item.price * item.quantity, currency)}
                    </p>

                    {/* Quantity Controls */}
                    <div className="cart-item-controls">
                      <div className="qty-control">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="remove-item-btn"
                        onClick={() => onRemoveItem(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer Footer (Subtotal & Total) */}
        {cartItems.length > 0 && !checkedOut && (
          <div className="cart-drawer-footer">
            <div className="cart-summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal, currency)}</span>
            </div>
            <div className="cart-summary-row">
              <span>Shipping</span>
              <span className="free-shipping">FREE</span>
            </div>
            <div className="cart-summary-row cart-total-row">
              <span>Total</span>
              <span>{formatPrice(total, currency)}</span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg cart-checkout-btn"
              onClick={handleCheckout}
            >
              Checkout Now
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
