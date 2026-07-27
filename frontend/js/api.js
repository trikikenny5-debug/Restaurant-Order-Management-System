// Central place for API base URL and fetch helper
const API_BASE = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function clearToken() {
  localStorage.removeItem('token');
}

function isLoggedIn() {
  return !!getToken();
}

async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 || res.status === 403) {
    // Session expired or invalid — send them back to the staff portal
    // instead of leaving them stuck on a page full of failed requests.
    clearToken();
    const onStaffPage = ['dishes.html', 'orders.html', 'dashboard.html', 'manage-reservations.html']
      .includes(window.location.pathname.split('/').pop());
    if (onStaffPage) {
      window.location.href = 'staff-portal.html?expired=1';
    }
    throw new Error(data.error || 'Your session has expired — please log in again');
  }

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
