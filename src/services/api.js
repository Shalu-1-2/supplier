// Full Supplier Backend API Service
const API_ROOT =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : 'https://jalmitra-backend-h0ky.onrender.com/api');
const API_BASE = `${API_ROOT}/supplier`;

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
      const res = await fetch(`${API_BASE}/stats`);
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
  async getOrders(status = '') {
    try {
      const url = status && status !== 'All Orders' 
        ? `${API_BASE}/orders?status=${encodeURIComponent(status)}`
        : `${API_BASE}/orders`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Orders fetch failed');
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      console.warn('Orders fetch error:', err.message);
      return [];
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
      const res = await fetch(`${API_BASE}/products`);
      if (!res.ok) throw new Error('Products fetch failed');
      const data = await res.json();
      if (Array.isArray(data.data) && data.data.length > 0) {
        localStorage.setItem('jalmitraProducts', JSON.stringify(data.data));
        return data.data;
      }
      return JSON.parse(localStorage.getItem('jalmitraProducts') || '[]');
    } catch (err) {
      return JSON.parse(localStorage.getItem('jalmitraProducts') || '[]');
    }
  },

  async addProduct(product) {
    try {
      const res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!res.ok) throw new Error('Failed to add product');
      const data = await res.json();
      const existing = JSON.parse(localStorage.getItem('jalmitraProducts') || '[]');
      localStorage.setItem('jalmitraProducts', JSON.stringify([data.data, ...existing]));
      return data.data;
    } catch (err) {
      const existing = JSON.parse(localStorage.getItem('jalmitraProducts') || '[]');
      const newP = { id: Date.now(), ...product };
      localStorage.setItem('jalmitraProducts', JSON.stringify([newP, ...existing]));
      return newP;
    }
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
  async getCustomers() {
    try {
      const res = await fetch(`${API_BASE}/customers`);
      if (!res.ok) throw new Error('Failed to fetch customers');
      const data = await res.json();
      return data.data || [];
    } catch (err) {
      return [];
    }
  },

  // --- NOTIFICATIONS ---
  async getNotifications() {
    try {
      const res = await fetch(`${API_BASE}/notifications`);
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
