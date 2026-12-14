import { api } from './api.js';

// POST {{baseUrl}}/api/v1/admin/auth/login
export async function loginRequest({ email, password }) {
  const res = await api('/api/v1/admin/auth/login', {
    method: 'POST',
    body: { email, password },
  });

  const { accessToken, refreshToken, expiresIn, user } = res.data;

  return {
    token: accessToken,
    refreshToken,
    expiresAt: Date.now() + expiresIn * 1000,   // expiresIn is in seconds (1200 = 20 min)
    user: {
      ...user,
      name: user.fullName,          // Topbar / Settings read user.name
      role: user.roles?.[0] || 'ADMIN',
    },
  };
}

// Register: no API yet, still demo
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function registerRequest({ name, email, password }) {
  await wait(500);
  if (!name || !email || password.length < 6) throw new Error('Fill every field. Password needs 6+ characters.');
  return { token: 'demo-token', expiresAt: Date.now() + 20 * 60 * 1000, user: { name, email, role: 'ADMIN' } };
}