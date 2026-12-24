import React, { useState, useEffect } from 'react';
import { staffAPI, authAPI } from '../services/api';

function StaffDashboard({ isOpen, onClose, user, onUserUpdate, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalAssigned: 0,
    pendingOrders: 0,
    pendingEnquiries: 0,
    completedTasks: 0,
  });
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [assignedEnquiries, setAssignedEnquiries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [replyText, setReplyText] = useState({});

  useEffect(() => {
    if (isOpen) {
      fetchDashboard();
      setProfileForm({ name: user?.name || '', phone: user?.phone || '' });
    }
  }, [isOpen, user]);

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await staffAPI.getDashboard();
      setStats(data.stats || {});
      setAssignedOrders(data.assignedOrders || []);
      setAssignedEnquiries(data.assignedEnquiries || []);
    } catch (err) {
      setError(err.message || 'Failed to load staff dashboard');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await staffAPI.updateOrderStatus(orderId, { status: newStatus });
      showToast(`Order status updated to ${newStatus}`);
      fetchDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEnquiryRespond = async (enquiryId) => {
    const response = replyText[enquiryId];
    if (!response || !response.trim()) return;
    try {
      await staffAPI.respondEnquiry(enquiryId, { response, status: 'Resolved' });
      showToast('Enquiry response sent');
      setReplyText((prev) => ({ ...prev, [enquiryId]: '' }));
      fetchDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const data = await authAPI.updateProfile(profileForm);
      onUserUpdate(data.user);
      showToast('Profile updated successfully');
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    try {
      await authAPI.updatePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      showToast('Password updated successfully');
    } catch (err) {
      setError(err.message);
    }
  };

  if (!isOpen) return null;

  const filteredOrders = assignedOrders.filter((a) => {
    const id = a.order?._id || '';
    const customer = a.order?.user?.name || '';
    return (
      id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="cart-overlay" onClick={onClose} role="presentation">
      <div
        className="admin-dashboard-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Staff Dashboard"
        style={{ display: 'flex', flexDirection: 'column', maxWidth: '1050px', width: '95%', maxHeight: '90vh' }}
      >
        {/* Top Bar */}
        <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid #e2e8f0' }}>
          <div>
            <h2 style={{ margin: 0 }}>📦 Kits Toy Store — Staff Dashboard</h2>
            <small style={{ color: '#64748b' }}>Logged in as {user?.name} ({user?.role})</small>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button type="button" className="btn-secondary" onClick={onLogout}>
              Logout
            </button>
            <button type="button" className="cart-close-btn" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
        </div>

        {toast && (
          <div style={{ background: '#ecfdf5', color: '#065f46', padding: '10px 24px', fontWeight: 600 }}>
            ✅ {toast}
          </div>
        )}
        {error && (
          <div style={{ background: '#fef2f2', color: '#991b1b', padding: '10px 24px', fontWeight: 600 }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Sidebar */}
          <aside style={{ width: '210px', background: '#f8fafc', borderRight: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { id: 'overview', label: '📊 Overview' },
              { id: 'orders', label: '📦 Assigned Orders' },
              { id: 'enquiries', label: '💬 Enquiries' },
              { id: 'profile', label: '👤 My Profile' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  background: activeTab === tab.id ? '#ff6b6b' : 'transparent',
                  color: activeTab === tab.id ? '#fff' : '#334155',
                }}
              >
                {tab.label}
              </button>
            ))}
          </aside>

          {/* Main Content */}
          <main style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
            {loading ? (
              <p>Loading staff workspace...</p>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <div>
                    <h3>Work Summary</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginTop: '16px' }}>
                      <div className="stat-card" style={{ padding: '18px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Total Assigned</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.totalAssigned}</div>
                      </div>
                      <div className="stat-card" style={{ padding: '18px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Pending Orders</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#f59e0b' }}>{stats.pendingOrders}</div>
                      </div>
                      <div className="stat-card" style={{ padding: '18px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Pending Enquiries</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#3b82f6' }}>{stats.pendingEnquiries}</div>
                      </div>
                      <div className="stat-card" style={{ padding: '18px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
                        <div style={{ color: '#64748b', fontSize: '0.85rem' }}>Completed Tasks</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#10b981' }}>{stats.completedTasks}</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'orders' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ margin: 0 }}>Assigned Orders</h3>
                      <input
                        type="text"
                        placeholder="Search by order ID or customer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '240px' }}
                      />
                    </div>
                    {filteredOrders.length === 0 ? (
                      <p style={{ color: '#64748b' }}>No orders assigned to you yet.</p>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                            <th style={{ padding: '10px' }}>Order ID</th>
                            <th style={{ padding: '10px' }}>Customer</th>
                            <th style={{ padding: '10px' }}>Current Status</th>
                            <th style={{ padding: '10px' }}>Update Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredOrders.map((item) => (
                            <tr key={item._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '10px', fontFamily: 'monospace' }}>{item.order._id.slice(-6)}</td>
                              <td style={{ padding: '10px' }}>{item.order.user?.name || 'Customer'}</td>
                              <td style={{ padding: '10px', fontWeight: 600 }}>{item.order.status}</td>
                              <td style={{ padding: '10px' }}>
                                <select
                                  value={item.order.status}
                                  onChange={(e) => handleOrderStatusChange(item.order._id, e.target.value)}
                                  style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Processing">Processing</option>
                                  <option value="Packed">Packed</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}

                {activeTab === 'enquiries' && (
                  <div>
                    <h3>Assigned Customer Enquiries</h3>
                    {assignedEnquiries.length === 0 ? (
                      <p style={{ color: '#64748b' }}>No enquiries assigned to you yet.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {assignedEnquiries.map((item) => (
                          <div key={item._id} style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: '10px', background: '#fff' }}>
                            <div style={{ fontWeight: 600 }}>{item.enquiry.subject || 'Customer Enquiry'}</div>
                            <p style={{ color: '#475569', margin: '6px 0' }}>{item.enquiry.message}</p>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                              <input
                                type="text"
                                placeholder="Write your response..."
                                value={replyText[item.enquiry._id] || ''}
                                onChange={(e) =>
                                  setReplyText((prev) => ({ ...prev, [item.enquiry._id]: e.target.value }))
                                }
                                style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                              />
                              <button
                                type="button"
                                className="btn-primary"
                                onClick={() => handleEnquiryRespond(item.enquiry._id)}
                              >
                                Send Reply
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                    <form onSubmit={handleProfileSave} style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                      <h4>Update Profile</h4>
                      <div className="form-group">
                        <label>Full Name</label>
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Phone</label>
                        <input
                          type="tel"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                        />
                      </div>
                      <button type="submit" className="btn-primary">Save Profile</button>
                    </form>

                    <form onSubmit={handlePasswordSave} style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                      <h4>Change Password</h4>
                      <div className="form-group">
                        <label>Current Password</label>
                        <input
                          type="password"
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>New Password</label>
                        <input
                          type="password"
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                          minLength={6}
                          required
                        />
                      </div>
                      <button type="submit" className="btn-primary">Update Password</button>
                    </form>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default StaffDashboard;
