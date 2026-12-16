const BASE = '';

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'include',
    ...options,
  });
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = (data && data.error) || res.statusText || 'Request failed';
    throw new Error(msg);
  }
  return data;
}

export const api = {
  getPublic: () => request('/api/public'),
  login: (password) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ password }) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),

  listPoetry: () => request('/api/poetry'),
  createPoetry: (payload) => request('/api/poetry', { method: 'POST', body: JSON.stringify(payload) }),
  updatePoetry: (id, payload) => request(`/api/poetry/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePoetry: (id) => request(`/api/poetry/${id}`, { method: 'DELETE' }),

  listBooks: () => request('/api/books'),
  createBook: (formData) => fetch('/api/books', { method: 'POST', body: formData, credentials: 'include' }).then(async (r) => {
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Upload failed');
    return d;
  }),
  updateBook: (id, payload) => request(`/api/books/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBook: (id) => request(`/api/books/${id}`, { method: 'DELETE' }),

  getSettings: () => request('/api/settings'),
  saveSettings: (payload) => request('/api/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};
