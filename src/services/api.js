// Central fetch wrapper. Point VITE_API_URL (in .env) to your backend.
export const AUTH_STORAGE_KEY = 'cw_auth';

const BASE_URL = (import.meta.env.VITE_API_URL || 'https://reminder-grumbling-fanatic.ngrok-free.dev').replace(/\/+$/, '');

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session?.expiresAt && Date.now() > session.expiresAt && !session.refreshToken) {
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
// Apne backend ke hisaab se check karo
const REFRESH_PATH = '/api/v1/admin/auth/refresh';

let refreshPromise = null;

function logout() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('auth:unauthorized'));
}

async function doRefresh() {
  const session = getStoredSession();
  if (!session?.refreshToken) return null;

  const res = await fetch(`${BASE_URL}${REFRESH_PATH}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(BASE_URL.includes('ngrok') ? { 'ngrok-skip-browser-warning': 'true' } : {}),
    },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  });

  if (res.status === 400 || res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw new Error(`Token refresh failed (${res.status})`);

  const json = await res.json();
  const payload = json.data || json;
  const tokens = payload.tokens || payload;
  if (!tokens.accessToken) return null;

  const next = {
    ...session,
    token: tokens.accessToken,
    refreshToken: tokens.refreshToken ?? session.refreshToken,
    expiresAt: tokens.expiresIn ? Date.now() + Number(tokens.expiresIn) * 1000 : null,
  };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent('auth:refreshed', { detail: next }));
  return next.token;
}

// Ek saath kai 401 aayein to bhi refresh ek hi baar chale
function refreshToken() {
  refreshPromise ??= doRefresh().finally(() => { refreshPromise = null; });
  return refreshPromise;
}
export async function api(
  path,
  { method = 'GET', body, params, token, auth = true, responseType = 'json' } = {}
) {
  const authToken = auth ? (token ?? getStoredToken()) : null;
  const url = `${BASE_URL}${path}${buildQuery(params)}`;

  const isNgrok = BASE_URL.includes('ngrok');

  const send = (jwt) =>
    fetch(url, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
        ...(isNgrok ? { 'ngrok-skip-browser-warning': 'true' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let res = await send(authToken);

  if (res.status === 401 && auth) {
    const newToken = await refreshToken();
    if (newToken) res = await send(newToken);
    if (!newToken || res.status === 401) logout();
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
