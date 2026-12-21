import { api, unwrapPage } from './api.js';

// GET {{baseUrl}}/api/v1/admin/audit-logs?page=0&size=20
export async function listAuditLogs({ page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/audit-logs', {
    params: { page, size },
  });
  return unwrapPage(res, size);
}
