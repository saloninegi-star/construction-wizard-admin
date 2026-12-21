import { api } from './api.js';

// POST {{baseUrl}}/api/v1/admin/auth/login
export async function loginRequest({ email, password }) {
  const res = await api('/api/v1/admin/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });

  // Support json.data.tokens.accessToken, json.data.accessToken, json.accessToken, or json.token
  const payload = res?.data || res || {};
  const tokens = payload.tokens || payload;
  const accessToken = tokens.accessToken || tokens.token || res?.accessToken || res?.token;

  if (!accessToken) {
    throw new Error('Authentication failed: access token missing in response.');
  }

  const refreshToken = tokens.refreshToken ?? payload.refreshToken ?? null;
  const expiresIn = tokens.expiresIn ?? payload.expiresIn;
  const parsedExpiresIn = Number(expiresIn);
  const expiresAt =
    expiresIn !== undefined && expiresIn !== null && Number.isFinite(parsedExpiresIn)
      ? Date.now() + parsedExpiresIn * 1000
      : null;

  const rawUser = payload.user || {};

  return {
    token: accessToken,
    refreshToken,
    expiresAt,
    user: {
      ...rawUser,
      email: rawUser.email || email,
      name: rawUser.fullName || rawUser.name || rawUser.email || email,
      role: rawUser.roles?.[0] || rawUser.role || 'ADMIN',
    },
  };
}

// Register: no API in Postman collection yet, keeping demo behavior intact
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function registerRequest({ name, email, password }) {
  await wait(500);
  if (!name || !email || password.length < 6) {
    throw new Error('Fill every field. Password needs 6+ characters.');
  }
  return {
    token: 'demo-token',
    expiresAt: Date.now() + 20 * 60 * 1000,
    user: { name, email, role: 'ADMIN' },
  };
}
