import { apiRequest } from '../../services/api';
import authService from '../../services/authService';

function authHeaders() {
  return { Authorization: `Bearer ${authService.getToken()}` };
}

async function adminRequest(path, options = {}) {
  try {
    return await apiRequest(path, options);
  } catch (err) {
    if (err.status === 401 || /token.*expired|invalid.*token/i.test(err.message || '')) {
      authService.logout();
      if (window.location.pathname !== '/admin/login') {
        window.location.replace('/admin/login');
      }
    }
    throw err;
  }
}

// Generic REST resource client used by every simple admin module
// (categories, collections, banners, gifts, coupons, reviews, customers...).
function createResource(basePath) {
  return {
    list: (query = '') => adminRequest(`${basePath}${query}`, { headers: authHeaders() }),
    get: (id) => adminRequest(`${basePath}/${id}`, { headers: authHeaders() }),
    create: (data) => adminRequest(basePath, { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }),
    update: (id, data) => adminRequest(`${basePath}/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }),
    remove: (id) => adminRequest(`${basePath}/${id}`, { method: 'DELETE', headers: authHeaders() }),
  };
}

export const categoriesApi = createResource('/categories');
export const collectionsApi = createResource('/collections');
export const bannersApi = createResource('/banners');
export const giftsApi = createResource('/gifts');
export const couponsApi = createResource('/coupons');
export const customersApi = createResource('/customers');

export const reviewsApi = {
  ...createResource('/reviews'),
  updateStatus: (id, status) => adminRequest(`/reviews/${id}/status`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status }) }),
};

export const ordersApi = {
  list: (query = '') => adminRequest(`/orders${query}`, { headers: authHeaders() }),
  get: (id) => adminRequest(`/orders/${id}`, { headers: authHeaders() }),
  updateStatus: (id, data) => adminRequest(`/orders/${id}/status`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }),
  remove: (id) => adminRequest(`/orders/${id}`, { method: 'DELETE', headers: authHeaders() }),
};

export const paymentsApi = {
  list: (query = '') => adminRequest(`/payments${query}`, { headers: authHeaders() }),
  updateStatus: (id, data) => adminRequest(`/payments/${id}/status`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }),
};

export const inventoryApi = {
  list: (query = '') => adminRequest(`/inventory${query}`, { headers: authHeaders() }),
  adjust: (id, data) => adminRequest(`/inventory/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }),
};

export const productsApi = {
  list: (query = '') => adminRequest(`/products${query}`, { headers: authHeaders() }),
  create: (data) => adminRequest('/products', { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }),
  update: (id, data) => adminRequest(`/products/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }),
  remove: (id) => adminRequest(`/products/${id}`, { method: 'DELETE', headers: authHeaders() }),
};

export const dashboardApi = {
  summary: () => adminRequest('/dashboard/summary', { headers: authHeaders() }),
  reports: (days = 30) => adminRequest(`/dashboard/reports?days=${days}`, { headers: authHeaders() }),
};

export const settingsApi = {
  get: () => adminRequest('/settings', { headers: authHeaders() }),
  update: (data) => adminRequest('/settings', { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data) }),
};
