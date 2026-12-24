import React, { useState, useEffect } from 'react';
import { ordersAPI } from '../services/api';
import { formatPrice } from '../utils/currency';

/**
 * UserDashboard Component
 * Displays the logged-in customer's profile and personal order history.
 */
function UserDashboard({
  isOpen,
  onClose,
  user,
  currency,
  cartItems = [],
  localOrders = [],
  onOpenCart,
}) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setError('');

    ordersAPI
      .getMyOrders()
      .then((data) => setOrders(data.orders || []))
      .catch((err) => setError(err.message || 'Failed to load your orders'))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen || !user) return null;

  // Combine backend orders with locally placed checkout orders
  const allOrders = [...localOrders, ...orders];

  return (
    <div className="cart-overlay" onClick={onClose} role="presentation">
      <div
        className="auth-modal"
        style={{ maxWidth: '640px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="My ToyLand Dashboard"
      >
        <div className="auth-modal-header">
          <h2>🎒 My ToyLand Dashboard</h2>
          <button
            type="button"
            className="cart-close-btn"
            onClick={onClose}
            aria-label="Close user dashboard"
          >
            ✕
          </button>
        </div>

        {/* Profile Summary */}
        <div className="feature-card" style={{ padding: '14px 18px', marginBottom: '18px', textAlign: 'left' }}>
          <strong>{user.name}</strong> ({user.email}) — <span className="product-stock">{user.role}</span>
        </div>

        {/* Current Cart Summary */}
        {cartItems.length > 0 && (
          <div style={{ marginBottom: '20px', padding: '14px', background: '#f0f9ff', borderRadius: '14px', border: '1px solid #bae6fd' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <strong>🛒 Items Currently in Your Cart ({cartItems.reduce((s, i) => s + i.quantity, 0)})</strong>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
              >
                Open Cart
              </button>
            </div>
            <ul style={{ fontSize: '0.9rem', color: '#1e293b', paddingLeft: '16px', listStyle: 'disc' }}>
              {cartItems.map((item) => (
                <li key={item.id}>
                  {item.name} &times; {item.quantity} ({formatPrice(item.price * item.quantity, currency)})
                </li>
              ))}
            </ul>
          </div>
        )}

        <h3 style={{ marginBottom: '12px' }}>My Order History</h3>

        {loading && <p>Loading your orders...</p>}
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && allOrders.length === 0 && (
          <p style={{ color: '#475569' }}>
            You haven&apos;t placed any orders yet. Add some toys to your cart to get started!
          </p>
        )}

        {!loading && allOrders.length > 0 && (
          <ul className="cart-items-list">
            {allOrders.map((order) => (
              <li
                key={order._id}
                className="cart-item"
                style={{ flexDirection: 'column', gap: '10px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <div>
                    <strong>Order #{order.orderId}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                      Placed on {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="cart-item-price" style={{ marginBottom: '4px' }}>
                      {formatPrice(order.totalINR, currency)}
                    </div>
                    <span className="product-stock">{order.status}</span>
                  </div>
                </div>

                {/* Ordered Items */}
                {order.items && order.items.length > 0 && (
                  <div style={{ fontSize: '0.9rem', color: '#1e293b', borderTop: '1px solid #cbd5e1', paddingTop: '8px' }}>
                    <strong>Items:</strong>
                    <ul style={{ marginTop: '4px', paddingLeft: '16px', listStyle: 'disc' }}>
                      {order.items.map((item, idx) => (
                        <li key={idx}>
                          {item.name} &times; {item.quantity} ({formatPrice(item.priceINR * item.quantity, currency)})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Shipping Address */}
                {order.shippingAddress && (
                  <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                    <strong>Ship to:</strong> {order.shippingAddress.fullName}, {order.shippingAddress.address}, {order.shippingAddress.city} ({order.shippingAddress.postalCode}) • {order.shippingAddress.phone}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;
