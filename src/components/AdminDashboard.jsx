import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { formatPrice } from '../utils/currency';

/**
 * AdminDashboard Component
 * Displays live backend statistics (total orders, revenue, customers, staff)
 * and recent orders for authenticated Admin users.
 */
function AdminDashboard({ isOpen, onClose, currency }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setError('');

    adminAPI
      .getDashboard()
      .then((data) => setStats(data.stats))
      .catch((err) => setError(err.message || 'Failed to load admin dashboard'))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="cart-overlay" onClick={onClose} role="presentation">
      <div
        className="auth-modal"
        style={{ maxWidth: '680px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Admin Dashboard"
      >
        <div className="auth-modal-header">
          <h2>🛠️ ToyLand Admin Dashboard</h2>
          <button
            type="button"
            className="cart-close-btn"
            onClick={onClose}
            aria-label="Close admin dashboard"
          >
            ✕
          </button>
        </div>

        {loading && <p>Loading dashboard statistics...</p>}
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        {stats && !loading && (
          <div>
            <div className="features-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '20px' }}>
              <div className="feature-card" style={{ padding: '16px' }}>
                <div className="feature-title">Total Orders</div>
                <div className="product-price">{stats.totalOrders}</div>
              </div>
              <div className="feature-card" style={{ padding: '16px' }}>
                <div className="feature-title">Total Revenue</div>
                <div className="product-price">
                  {formatPrice(stats.totalRevenueINR || 0, currency)}
                </div>
              </div>
              <div className="feature-card" style={{ padding: '16px' }}>
                <div className="feature-title">Customers</div>
                <div className="product-price">{stats.totalCustomers}</div>
              </div>
              <div className="feature-card" style={{ padding: '16px' }}>
                <div className="feature-title">Staff Accounts</div>
                <div className="product-price">{stats.totalStaff}</div>
              </div>
            </div>

            <h3 style={{ marginBottom: '10px' }}>Recent Orders</h3>
            {stats.recentOrders && stats.recentOrders.length > 0 ? (
              <ul className="cart-items-list">
                {stats.recentOrders.map((order) => (
                  <li key={order._id} className="cart-item" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{order.orderId}</strong> — {order.userId?.name || 'Customer'}
                    </div>
                    <div>
                      <span>{formatPrice(order.totalINR, currency)}</span>{' '}
                      <span className="product-stock">{order.status}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: '#475569' }}>No orders placed yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
