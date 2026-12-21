import { api, unwrapPage } from './api.js';

// GET {{baseUrl}}/api/v1/admin/withdrawals?page=0&size=20
export async function listWithdrawals({ page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/withdrawals', {
    params: { page, size },
  });
  return unwrapPage(res, size);
}

// POST {{baseUrl}}/api/v1/admin/withdrawals/{{withdrawalId}}/approve
export async function approveWithdrawal(withdrawalId) {
  return api(`/api/v1/admin/withdrawals/${encodeURIComponent(withdrawalId)}/approve`, {
    method: 'POST',
  });
}

// POST {{baseUrl}}/api/v1/admin/withdrawals/{{withdrawalId}}/reject
export async function rejectWithdrawal(withdrawalId, { reason }) {
  return api(`/api/v1/admin/withdrawals/${encodeURIComponent(withdrawalId)}/reject`, {
    method: 'POST',
    body: { reason },
  });
}
