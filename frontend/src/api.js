const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export const auth = {
  get token() { return localStorage.getItem('dv_token'); },
  set(token) { localStorage.setItem('dv_token', token); },
  clear() { localStorage.removeItem('dv_token'); },
};

async function request(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  if (auth.token) headers.Authorization = `Bearer ${auth.token}`;
  if (body) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: form || (body && JSON.stringify(body)) });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth.token) { auth.clear(); }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password } }),
  register: (form) => request('/api/documents', { method: 'POST', form }),
  list: () => request('/api/documents'),
  qr: (id) => request(`/api/documents/${id}/qr`),
  revoke: (id) => request(`/api/documents/${id}/revoke`, { method: 'POST' }),
  verify: (form) => request('/api/verify', { method: 'POST', form }),
  audit: () => request('/api/audit'),
};
