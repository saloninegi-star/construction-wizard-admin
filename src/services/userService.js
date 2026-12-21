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

// GET {{baseUrl}}/api/v1/admin/users?page=0&size=20
export async function getAdminUsers({ page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/users', {
    params: { page, size },
  });
  return unwrapPage(res, size);
}

/**
 * Fetches blocked user IDs from /api/v1/admin/lms/users?blocked=true because
 * the LMS user list DTO omits the `blocked` boolean field.
 */
export async function getBlockedUserIds() {
  const ids = new Set();
  let page = 0;
  let totalPages = 1;
  while (page < totalPages && page < 10) {
    const res = await getUsers({ blocked: 'true', page, size: 100 });
    res.content.forEach((u) => {
      if (u?.id) ids.add(u.id);
    });
    totalPages = res.totalPages || 0;
    page += 1;
  }
  return ids;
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
export async function unblockUser(userId, { reason }) {
  return api(`/api/v1/admin/users/${encodeURIComponent(userId)}/unblock`, {
    method: 'POST',
    body: { reason },
  });
}

// DELETE {{baseUrl}}/api/v1/admin/lms/users/{{userId}} (Soft Delete)
export async function deleteUser(userId) {
  return api(`/api/v1/admin/lms/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}
