const API_BASE = '/api';

async function fetchAPI(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'API request failed');
    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

// Machine Service
export const machineAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    return fetchAPI(`/machines?${params}`);
  },
  getById: (id) => fetchAPI(`/machines/${id}`),
  getStats: () => fetchAPI('/machines/stats'),
  create: (data) => fetchAPI('/machines', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => fetchAPI(`/machines/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateStatus: (id, status) => fetchAPI(`/machines/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  delete: (id) => fetchAPI(`/machines/${id}`, { method: 'DELETE' })
};

// Task Service
export const taskAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    return fetchAPI(`/tasks?${params}`);
  },
  getById: (id) => fetchAPI(`/tasks/${id}`),
  getStats: () => fetchAPI('/tasks/stats'),
  getUpcoming: (days = 7) => fetchAPI(`/tasks/upcoming?days=${days}`),
  getOverdue: () => fetchAPI('/tasks/overdue'),
  create: (data) => fetchAPI('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => fetchAPI(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  complete: (id) => fetchAPI(`/tasks/${id}/complete`, { method: 'PATCH' }),
  delete: (id) => fetchAPI(`/tasks/${id}`, { method: 'DELETE' })
};

// Notification Service
export const notificationAPI = {
  getAll: () => fetchAPI('/notifications'),
  getOverdue: () => fetchAPI('/notifications/overdue'),
  getUpcoming: () => fetchAPI('/notifications/upcoming'),
  check: () => fetchAPI('/notifications/check', { method: 'POST' }),
  dismiss: (id) => fetchAPI(`/notifications/${id}/dismiss`, { method: 'PATCH' })
};

// Dashboard (aggregated)
export const dashboardAPI = {
  getData: () => fetchAPI('/dashboard')
};
