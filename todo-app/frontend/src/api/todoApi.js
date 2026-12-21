const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status})`);
  }
  return payload;
}

export const todoApi = {
  health() {
    return request('/api/health');
  },

  list(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    });
    const qs = params.toString();
    return request(`/api/todos${qs ? `?${qs}` : ''}`);
  },

  create(data) {
    return request('/api/todos', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update(id, patch) {
    return request(`/api/todos/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  remove(id) {
    return request(`/api/todos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  bulkToggle(completed) {
    return request('/api/todos/bulk-toggle', {
      method: 'POST',
      body: JSON.stringify({ completed }),
    });
  },

  clearCompleted() {
    return request('/api/todos/completed', {
      method: 'DELETE',
    });
  },
};
