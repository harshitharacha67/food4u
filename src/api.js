const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('food4u_token');
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed. Please try again.');
  return data;
}

export async function registerUser(details) {
  const data = await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(details) });
  saveSession(data);
  return data.user;
}

export async function loginUser(details) {
  const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(details) });
  saveSession(data);
  return data.user;
}

function saveSession(data) {
  localStorage.setItem('food4u_token', data.token);
  localStorage.setItem('food4u_user', JSON.stringify(data.user));
}

export function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('food4u_user')) || null; }
  catch { return null; }
}

export function logoutUser() {
  localStorage.removeItem('food4u_token');
  localStorage.removeItem('food4u_user');
}
