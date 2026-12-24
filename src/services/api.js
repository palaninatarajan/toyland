// Frontend API service for communicating with the Kits Toy Store Node.js + Express backend.

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Helper to make authenticated or public JSON requests.
 * Sends HTTP-only cookies (credentials: 'include') and Bearer token fallback.
 */
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('toyland_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export const authAPI = {
  register: (payload) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  getMe: () => apiRequest('/auth/me'),
  forgotPassword: (email) =>
    apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload) =>
    apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  updateProfile: (payload) =>
    apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  updatePassword: (payload) =>
    apiRequest('/auth/password', { method: 'PUT', body: JSON.stringify(payload) }),
  getWishlist: () => apiRequest('/auth/wishlist'),
  toggleWishlist: (productId) =>
    apiRequest(`/auth/wishlist/${productId}`, { method: 'POST' }),
};

export const productsAPI = {
  getAll: () => apiRequest('/products'),
  create: (payload) =>
    apiRequest('/products', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
};

export const categoriesAPI = {
  getAll: () => apiRequest('/categories'),
  create: (payload) =>
    apiRequest('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  remove: (id) => apiRequest(`/categories/${id}`, { method: 'DELETE' }),
};

export const ordersAPI = {
  place: (payload) =>
    apiRequest('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => apiRequest('/orders/my'),
  getAll: () => apiRequest('/orders'),
  assignStaff: (id, staffId) =>
    apiRequest(`/orders/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ staffId }),
    }),
  updateStatus: (id, status, internalNotes) =>
    apiRequest(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, internalNotes }),
    }),
};

export const contactAPI = {
  submit: (payload) =>
    apiRequest('/contact', { method: 'POST', body: JSON.stringify(payload) }),
  getAll: () => apiRequest('/contact'),
};

export const adminAPI = {
  getDashboard: () => apiRequest('/admin/dashboard'),
  getUsers: () => apiRequest('/admin/users'),
  createStaff: (payload) =>
    apiRequest('/admin/staff', { method: 'POST', body: JSON.stringify(payload) }),
  updateUserStatus: (id, status) =>
    apiRequest(`/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

export const staffAPI = {
  getDashboard: () => apiRequest('/staff/dashboard'),
  updateOrderStatus: (orderId, payload) =>
    apiRequest(`/staff/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  respondEnquiry: (enquiryId, payload) =>
    apiRequest(`/staff/enquiries/${enquiryId}/respond`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
