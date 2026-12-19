// Full Supplier Backend API Service
const API_ROOT =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : 'https://jalmitra-backend-h0ky.onrender.com/api');
const API_BASE = `${API_ROOT}/supplier`;

const authFetch = async (url, options = {}) => {
  const token = localStorage.getItem('supplierToken');
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
  return fetch(url, { ...options, headers });
};

export const supplierApi = {
  // --- AUTH ---
  async login(email, password) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      if (data.token) {
        localStorage.setItem('supplierToken', data.token);
      }
      if (data.data) {
        localStorage.setItem('supplier', JSON.stringify(data.data));
        localStorage.setItem('isLoggedIn', 'true');
      }
      return data;
    } catch (err) {
      if (!(err instanceof TypeError)) throw err; // wrong password: do not fall back
      console.warn('API login failed, checking localStorage:', err.message);
      const saved = JSON.parse(localStorage.getItem('supplier') || 'null');
      if (saved && saved.email === email && saved.password === password) {
        localStorage.setItem('isLoggedIn', 'true');
        return { success: true, data: saved };
      }
      throw err;
    }
  },

  async register(supplierData) {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplierData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      localStorage.setItem('supplier', JSON.stringify(data.data || supplierData));
      return data;
    } catch (err) {
      if (err instanceof TypeError) {
        throw new Error('Cannot reach the server. Please try again.');
      }
      throw err;
    }
  },

  async getProfile(id = 1) {
    try {
      const res = await fetch(`${API_BASE}/profile/${id}`);
      if (!res.ok) throw new Error('Profile fetch failed');
      const data = await res.json();
      if (data.data) {
        localStorage.setItem('supplier', JSON.stringify(data.data));
      }
      return data.data;
    } catch (err) {
      return JSON.parse(localStorage.getItem('supplier') || '{}');
    }
  },

  async updateProfile(id, profileData) {
    try {
      const res = await fetch(`${API_BASE}/profile/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      });
      if (!res.ok) throw new Error('Profile update failed');
      const data = await res.json();
      localStorage.setItem('supplier', JSON.stringify(data.data));
      return data.data;
    } catch (err) {
      console.warn('API profile update failed, storing locally:', err.message);
      const current = JSON.parse(localStorage.getItem('supplier') || '{}');
      const merged = { ...current, ...profileData };
      localStorage.setItem('supplier', JSON.stringify(merged));
      return merged;
    }
  },

  // --- STATS ---
  async getStats() {
    try {
      const saved = JSON.parse(localStorage.getItem('supplier') || '{}');
      const sid = saved?.id;
      const url = sid ? `${API_BASE}/stats?supplierId=${sid}` : `${API_BASE}/stats`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Stats fetch failed');
      const data = await res.json();
      return data.data;
    } catch (err) {
      return {
        total: 0,
        delivered: 0,
        pending: 0,
        cancelled: 0,
        todayOrders: 0,
        todayEarnings: 0,
        totalRevenue: 0
      };
    }
  },

  // --- ORDERS ---
  async getOrders(status = '', params = {}) {
    try {
      const saved = JSON.parse(localStorage.getItem('supplier') || '{}');
      const sid = saved?.id;
      const qs = new URLSearchParams();
      if (sid) qs.set('supplierId', sid);
      if (status && status !== 'All Orders') qs.set('status', status);
      if (params.q) qs.set('q', params.q);
      if (params.page) qs.set('page', params.page);
      if (params.limit) qs.set('limit', params.limit);
      const query = qs.toString() ? `?${qs.toString()}` : '';
      const res = await fetch(`${API_BASE}/orders${query}`);
      if (!res.ok) throw new Error('Orders fetch failed');
      const data = await res.json();
      if (params.page || params.limit) return data;
      return data.data || [];
    } catch (err) {
      console.warn('Orders fetch error:', err.message);
      return params.page || params.limit ? { data: [], total: 0, page: 1, totalPages: 1 } : [];
    }
  },

  async getOrderById(id) {
    try {
      const res = await fetch(`${API_BASE}/orders/${id}`);
      if (!res.ok) throw new Error('Order fetch failed');
      const data = await res.json();
      return data.data;
    } catch (err) {
      return null;
    }
  },

  async updateOrderStatus(orderId, status, note = '') {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note })
      });
      if (!res.ok) throw new Error('Status update failed');
      const data = await res.json();
      return data.data;
    } catch (err) {
      console.warn('Status update error:', err.message);
      return { orderId, status };
    }
  },

  // --- PRODUCTS ---
  async getProducts() {
    try {
      const saved = JSON.parse(localStorage.getItem('supplier') || '{}');
      const sid = saved?.id;
      const url = sid ? `${API_BASE}/products?supplierId=${sid}` : `${API_BASE}/products`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Products fetch failed');
      const data = await res.json();
      const list = Array.isArray(data.data) ? data.data : [];
      localStorage.setItem('jalmitraProducts', JSON.stringify(list));
      return list;
    } catch (err) {
      return [];
    }
  },

  async addProduct(product) {
    const saved = JSON.parse(localStorage.getItem('supplier') || '{}');
    const payload = { ...product, supplierId: product.supplierId || saved?.id || 1 };
    const res = await authFetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to add product');
    const existing = JSON.parse(localStorage.getItem('jalmitraProducts') || '[]');
    localStorage.setItem('jalmitraProducts', JSON.stringify([data.data, ...existing]));
    return data.data;
  },

  async updateProduct(id, product) {
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!res.ok) throw new Error('Failed to update product');
      const data = await res.json();
      const existing = JSON.parse(localStorage.getItem('jalmitraProducts') || '[]');
      const updated = existing.map(p => String(p.id) === String(id) ? data.data : p);
      localStorage.setItem('jalmitraProducts', JSON.stringify(updated));
      return data.data;
    } catch (err) {
      const existing = JSON.parse(localStorage.getItem('jalmitraProducts') || '[]');
      const updated = existing.map(p => String(p.id) === String(id) ? { ...p, ...product } : p);
      localStorage.setItem('jalmitraProducts', JSON.stringify(updated));
      return { id, ...product };
    }
  },

  async deleteProduct(id) {
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete product');
    } catch (err) {}
    const existing = JSON.parse(localStorage.getItem('jalmitraProducts') || '[]');
    const filtered = existing.filter(p => String(p.id) !== String(id));
    localStorage.setItem('jalmitraProducts', JSON.stringify(filtered));
    return true;
  },

  // --- REVIEWS ---
  async getReviews() {
    try {
      const res = await fetch(`${API_BASE}/reviews`);
      if (!res.ok) throw new Error('Failed to fetch reviews');
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      return [];
    }
  },

  // --- CUSTOMERS ---
  async getCustomers(params = {}) {
    try {
      const saved = JSON.parse(localStorage.getItem('supplier') || '{}');
      const sid = saved?.id;
      const qs = new URLSearchParams();
      if (sid) qs.set('supplierId', sid);
      if (params.q) qs.set('q', params.q);
      if (params.page) qs.set('page', params.page);
      if (params.limit) qs.set('limit', params.limit);
      const query = qs.toString() ? `?${qs.toString()}` : '';
      const res = await fetch(`${API_BASE}/customers${query}`);
      if (!res.ok) throw new Error('Failed to fetch customers');
      const data = await res.json();
      if (params.page || params.limit) return data;
      return data.data || [];
    } catch (err) {
      return params.page || params.limit ? { data: [], total: 0, page: 1, totalPages: 1 } : [];
    }
  },

  // --- NOTIFICATIONS ---
  async getNotifications() {
    try {
      const saved = JSON.parse(localStorage.getItem('supplier') || '{}');
      const sid = saved?.id;
      const url = sid ? `${API_BASE}/notifications?supplierId=${sid}` : `${API_BASE}/notifications`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch notifications');
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      return [];
    }
  },

  async markAllNotificationsRead() {
    try {
      const res = await fetch(`${API_BASE}/notifications/mark-read`, { method: 'PATCH' });
      return await res.json();
    } catch (err) {
      return { success: true };
    }
  }
};

export default supplierApi;
