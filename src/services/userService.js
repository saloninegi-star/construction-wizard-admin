import { api, unwrapPage } from './api.js';

// GET {{baseUrl}}/api/v1/admin/lms/users?q=&roleId=&blocked=&emailVerified=&page=0&size=20
export async function getUsers({ q, roleId, blocked, emailVerified, page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/lms/users', {
    params: { q, roleId, blocked, emailVerified, page, size },
  });
  return unwrapPage(res, size);
}

// GET {{baseUrl}}/api/v1/admin/lms/learners?q=&page=0&size=20 (roleId=1)
export async function getLearners({ q, page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/lms/learners', {
    params: { q, page, size },
  });
  return unwrapPage(res, size);
}

// GET {{baseUrl}}/api/v1/admin/lms/mentors?q=&page=0&size=20 (roleId=2)
export async function getMentors({ q, page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/lms/mentors', {
    params: { q, page, size },
  });
  return unwrapPage(res, size);
}

// GET {{baseUrl}}/api/v1/admin/users/{{userId}}
export async function getUserDetail(userId) {
  const res = await api(`/api/v1/admin/users/${encodeURIComponent(userId)}`);
  return res?.data ?? res;
}

// POST {{baseUrl}}/api/v1/admin/users/{{userId}}/block
export async function blockUser(userId, { reason }) {
  return api(`/api/v1/admin/users/${encodeURIComponent(userId)}/block`, {
    method: 'POST',
    body: { reason },
  });
}

// POST {{baseUrl}}/api/v1/admin/users/{{userId}}/unblock
export async function unblockUser(userId) {
  return api(`/api/v1/admin/users/${encodeURIComponent(userId)}/unblock`, {
    method: 'POST',
  });
}

// DELETE {{baseUrl}}/api/v1/admin/lms/users/{{userId}} (Soft Delete)
export async function deleteUser(userId) {
  return api(`/api/v1/admin/lms/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}
