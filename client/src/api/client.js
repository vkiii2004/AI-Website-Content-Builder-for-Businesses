/**
 * Live backend: set VITE_API_URL in client/.env (no trailing slash), e.g.
 *   VITE_API_URL=https://your-api.onrender.com
 * Dev default: empty → requests use /api and Vite proxies to local server.
 */
function apiOrigin() {
  const raw = import.meta.env.VITE_API_URL;
  if (raw == null || String(raw).trim() === '') return '';
  return String(raw).replace(/\/$/, '');
}

/** Full URL for an API path like `/auth/login` or `/projects/abc/export.html` */
export function apiUrl(path) {
  const p = path.startsWith('/') ? path : `/${path}`;
  const origin = apiOrigin();
  if (!origin) return `/api${p}`;
  return `${origin}/api${p}`;
}

export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = localStorage.getItem('awb_token');
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(apiUrl(path), { ...options, headers });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const err = new Error(data?.error || res.statusText || 'Request failed');
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}
