const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    credentials: 'include',
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || 'Request API gagal.');
  }
  return payload;
}

export const api = {
  bootstrap: () => request('/bootstrap'),
  me: () => request('/auth/me'),
  loginAdmin: (credentials) => request('/auth/admin', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  loginCashier: (credentials) => request('/auth/cashier', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  downloadBackup: async () => {
    const response = await fetch(`${API_BASE_URL}/backup/database`, {
      credentials: 'include',
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.message || 'Download backup gagal.');
    }
    return response.blob();
  },
  exportReportData: ({ tab, startDate, endDate }) => request(`/reports/export-data?tab=${encodeURIComponent(tab)}&startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`),
  saveProduct: (product) => request('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  }),
  toggleProduct: (id) => request(`/products/${id}/toggle`, { method: 'PATCH' }),
  saveCategory: (category) => request('/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  }),
  toggleCategory: (id) => request(`/categories/${id}/toggle`, { method: 'PATCH' }),
  saveStockIn: (record) => request('/stock-in', {
    method: 'POST',
    body: JSON.stringify(record),
  }),
  finishOpname: (opname) => request('/stock-opnames', {
    method: 'POST',
    body: JSON.stringify(opname),
  }),
  checkout: (payload) => request('/transactions', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  processReturn: (payload) => request('/returns', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  voidTransaction: (id, payload) => request(`/transactions/${id}/void`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  }),
  saveSettings: (settings) => request('/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  }),
  saveCashier: (cashier) => request('/cashiers', {
    method: 'POST',
    body: JSON.stringify(cashier),
  }),
};
