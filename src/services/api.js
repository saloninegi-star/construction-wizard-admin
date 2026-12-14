// Central fetch wrapper. Point VITE_API_URL (in .env) to your backend.
export const AUTH_STORAGE_KEY = 'cw_auth';

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session?.expiresAt && Date.now() > session.expiresAt) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function getStoredToken() {
  return getStoredSession()?.token || null;
}

export function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

function extractFilename(disposition) {
  if (!disposition) return null;
  const utfMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch?.[1]) return decodeURIComponent(utfMatch[1]);
  const plainMatch = disposition.match(/filename="?([^";]+)"?/i);
  return plainMatch?.[1] || null;
}

export async function api(
  path,
  { method = 'GET', body, params, token, auth = true, responseType = 'json' } = {}
) {
  const authToken = auth ? (token ?? getStoredToken()) : null;
  const url = `${BASE_URL}${path}${buildQuery(params)}`;

  const isNgrok = BASE_URL.includes('ngrok');

  const res = await fetch(url, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(isNgrok ? { 'ngrok-skip-browser-warning': 'true' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
  }

  if (responseType === 'blob') {
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || errData.error || `Request failed (${res.status})`);
    }
    return {
      blob: await res.blob(),
      filename: extractFilename(res.headers.get('Content-Disposition')),
      contentType: res.headers.get('Content-Type'),
    };
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Something went wrong (${res.status})`);
  }
  return data;
}

/**
 * Normalizes paginated API responses (Postman test scripts use json.data.content).
 */
export function unwrapPage(res, fallbackSize = 20) {
  const payload = res?.data ?? res ?? {};
  if (Array.isArray(payload)) {
    return {
      content: payload,
      totalElements: payload.length,
      totalPages: payload.length ? 1 : 0,
      page: 0,
      size: fallbackSize,
    };
  }
  const content = Array.isArray(payload.content) ? payload.content : [];
  return {
    content,
    totalElements: payload.totalElements ?? content.length,
    totalPages: payload.totalPages ?? (content.length ? 1 : 0),
    page: payload.number ?? payload.page ?? 0,
    size: payload.size ?? fallbackSize,
  };
}
