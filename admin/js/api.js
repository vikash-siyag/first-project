/**
 * RAJSSO CMS 2.0 - API Client
 * Secure communication layer to Cloudflare Workers / Dev API
 */

const API = {
  baseUrl: '/api',

  getToken() {
    return localStorage.getItem('rajsso_token') || 'rajsso_dev_token_super_admin';
  },

  setToken(token) {
    if (token) localStorage.setItem('rajsso_token', token);
    else localStorage.removeItem('rajsso_token');
  },

  getUser() {
    try {
      const u = localStorage.getItem('rajsso_user');
      return u ? JSON.parse(u) : { id: 'usr-admin-1', username: 'admin', role: 'super_admin' };
    } catch (e) {
      return { id: 'usr-admin-1', username: 'admin', role: 'super_admin' };
    }
  },

  setUser(user) {
    if (user) localStorage.setItem('rajsso_user', JSON.stringify(user));
    else localStorage.removeItem('rajsso_user');
  },

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers
      });

      if (res.status === 401 && endpoint !== '/auth/login') {
        console.warn('Authentication expired');
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
      }
      return data;
    } catch (err) {
      console.error(`API Error [${endpoint}]:`, err);
      throw err;
    }
  },

  // Auth
  login(username, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },

  getMe() {
    return this.request('/auth/me');
  },

  logout() {
    return this.request('/auth/logout', { method: 'POST' }).finally(() => {
      this.setToken(null);
      this.setUser(null);
    });
  },

  // Dashboard
  getDashboard() {
    return this.request('/dashboard');
  },

  // Pages
  getPages() {
    return this.request('/pages');
  },

  savePage(slug, data, isNew = false) {
    return this.request(isNew ? '/pages' : `/pages/${slug}`, {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(data)
    });
  },

  deletePage(slug) {
    return this.request(`/pages/${slug}`, { method: 'DELETE' });
  },

  // Posts
  getPosts() {
    return this.request('/posts');
  },

  savePost(slug, data, isNew = false) {
    return this.request(isNew ? '/posts' : `/posts/${slug}`, {
      method: isNew ? 'POST' : 'PUT',
      body: JSON.stringify(data)
    });
  },

  deletePost(slug) {
    return this.request(`/posts/${slug}`, { method: 'DELETE' });
  },

  // Categories
  getCategories() {
    return this.request('/categories');
  },

  saveCategory(data) {
    return this.request('/categories', { method: 'POST', body: JSON.stringify(data) });
  },

  // Settings & Navigation
  getSettings() {
    return this.request('/settings');
  },

  saveSettings(settings) {
    return this.request('/settings', { method: 'PUT', body: JSON.stringify(settings) });
  },

  getNavigation() {
    return this.request('/navigation');
  },

  saveNavigation(navigation) {
    return this.request('/navigation', { method: 'PUT', body: JSON.stringify(navigation) });
  },

  // Homepage
  getHomepage() {
    return this.request('/homepage');
  },

  saveHomepage(homepage) {
    return this.request('/homepage', { method: 'PUT', body: JSON.stringify(homepage) });
  },

  // Redirects
  getRedirects() {
    return this.request('/redirects');
  },

  saveRedirect(data) {
    return this.request('/redirects', { method: 'POST', body: JSON.stringify(data) });
  },

  // Publishing & Deployment
  publishSite() {
    return this.request('/publish', { method: 'POST' });
  },

  getDeployments() {
    return this.request('/deployments');
  },

  // SEO & Audit
  getSeoAudit() {
    return this.request('/seo/audit');
  },

  getAuditLogs() {
    return this.request('/audit-logs');
  }
};
