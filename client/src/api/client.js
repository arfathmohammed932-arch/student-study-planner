const TOKEN_KEY = 'study_planner_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!response.ok) {
    const fallbackMessage =
      response.status >= 500 && !data.message
        ? 'Backend API is unreachable on port 5000. Start the server (npm run dev) and try again.'
        : `Request failed (${response.status})`;
    const error = new Error(data.message || fallbackMessage);
    error.status = response.status;
    throw error;
  }
  return data;
}
