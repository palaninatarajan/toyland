import React, { useState } from 'react';
import { authAPI } from '../services/api';

/**
 * AuthModal Component
 * Modal dialog for Login, Registration, and Forgot Password for Kits Toy Store.
 * Public registration always creates a normal 'user' account.
 */
function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot' | 'reset'
  const [loginRole, setLoginRole] = useState('user'); // 'user' | 'staff' | 'admin'
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    resetToken: '',
    newPassword: '',
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (successMsg) setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const data = await authAPI.login({
          email: formData.email,
          password: formData.password,
          rememberMe,
        });
        if (loginRole && data.user.role !== loginRole) {
          throw new Error(
            `This account has role "${data.user.role}", not "${loginRole}". Please select the matching role tab.`
          );
        }
        localStorage.setItem('toyland_token', data.token);
        localStorage.setItem('toyland_user', JSON.stringify(data.user));
        onAuthSuccess(data.user);
        setFormData({ name: '', email: '', phone: '', password: '', resetToken: '', newPassword: '' });
        onClose();
      } else if (mode === 'register') {
        const data = await authAPI.register({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        });
        localStorage.setItem('toyland_token', data.token);
        localStorage.setItem('toyland_user', JSON.stringify(data.user));
        onAuthSuccess(data.user);
        setFormData({ name: '', email: '', phone: '', password: '', resetToken: '', newPassword: '' });
        onClose();
      } else if (mode === 'forgot') {
        const data = await authAPI.forgotPassword(formData.email);
        setSuccessMsg(
          data.resetToken
            ? `Reset token generated: ${data.resetToken} (Enter it below to reset your password)`
            : data.message
        );
        if (data.resetToken) {
          setFormData((prev) => ({ ...prev, resetToken: data.resetToken }));
          setMode('reset');
        }
      } else if (mode === 'reset') {
        const data = await authAPI.resetPassword({
          token: formData.resetToken,
          newPassword: formData.newPassword,
        });
        setSuccessMsg(data.message || 'Password reset successful! You can now log in.');
        setMode('login');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="cart-overlay" onClick={onClose} role="presentation">
      <div
        className="auth-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Kits Toy Store Authentication"
      >
        <div className="auth-modal-header">
          <h2>
            {mode === 'login' && 'Welcome Back! 🧸'}
            {mode === 'register' && 'Join Kits Toy Store! ✨'}
            {mode === 'forgot' && 'Forgot Password 🔑'}
            {mode === 'reset' && 'Reset Password 🔒'}
          </h2>
          <button
            type="button"
            className="cart-close-btn"
            onClick={onClose}
            aria-label="Close login modal"
          >
            ✕
          </button>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
            >
              Register
            </button>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'login' && (
            <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
              {[
                { id: 'user', label: '👤 User' },
                { id: 'staff', label: '📦 Staff' },
                { id: 'admin', label: '🛡️ Admin' },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setLoginRole(r.id);
                    setError('');
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 6px',
                    borderRadius: '8px',
                    border: loginRole === r.id ? '2px solid #ff6b6b' : '1px solid #cbd5e1',
                    background: loginRole === r.id ? '#fff5f5' : '#f8fafc',
                    color: loginRole === r.id ? '#c92a2a' : '#475569',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}
          {error && <div className="auth-error">{error}</div>}
          {successMsg && (
            <div className="auth-success" style={{ background: '#ecfdf5', color: '#065f46', padding: '10px 12px', borderRadius: '8px', marginBottom: '12px', fontSize: '0.9rem' }}>
              {successMsg}
            </div>
          )}

          {mode === 'register' && (
            <>
              <div
                style={{
                  background: '#eff6ff',
                  color: '#1e40af',
                  border: '1px solid #bfdbfe',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  marginBottom: '12px',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                }}
              >
                Account Role: <strong>👤 User (Customer)</strong>
                <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '2px' }}>
                  Staff and Admin accounts are created by an Administrator.
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="auth-phone">Phone Number</label>
                <input
                  id="auth-phone"
                  type="tel"
                  name="phone"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <div className="form-group">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <div className="form-group">
              <label htmlFor="auth-password">Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                  style={{ width: '100%', paddingRight: '42px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.1rem',
                  }}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
          )}

          {mode === 'login' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', fontSize: '0.88rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError('');
                  setSuccessMsg('');
                }}
                style={{ background: 'none', border: 'none', color: '#ff6b6b', cursor: 'pointer', fontWeight: 600 }}
              >
                Forgot password?
              </button>
            </div>
          )}

          {mode === 'reset' && (
            <>
              <div className="form-group">
                <label htmlFor="reset-token">Reset Token</label>
                <input
                  id="reset-token"
                  type="text"
                  name="resetToken"
                  placeholder="Paste reset token"
                  value={formData.resetToken}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  name="newPassword"
                  placeholder="At least 6 characters"
                  value={formData.newPassword}
                  onChange={handleChange}
                  minLength={6}
                  required
                />
              </div>
            </>
          )}

          <button type="submit" className="btn-primary auth-submit-btn" disabled={isLoading}>
            {isLoading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login'
                : mode === 'register'
                  ? 'Create Account'
                  : mode === 'forgot'
                    ? 'Send Reset Token'
                    : 'Reset Password'}
          </button>

          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
              style={{
                width: '100%',
                marginTop: '10px',
                background: 'none',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              ← Back to Login
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default AuthModal;
