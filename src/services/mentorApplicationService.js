import { api, unwrapPage } from './api.js';

// GET {{baseUrl}}/api/v1/admin/mentor-applications?status=SUBMITTED&page=0&size=20
export async function listMentorApplications({ status, page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/mentor-applications', {
    params: { status, page, size },
  });
  return unwrapPage(res, size);
}

// GET {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}
export async function getMentorApplicationDetail(applicationId) {
  const res = await api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}`);
  return res?.data ?? res;
}

// GET {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/documents/{{documentId}}
export async function downloadMentorDocument(applicationId, documentId) {
  return api(
    `/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/documents/${encodeURIComponent(documentId)}`,
    { responseType: 'blob' }
  );
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/approve
export async function approveMentorApplication(applicationId, { reason }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/approve`, {
    method: 'POST',
    body: { reason },
  });
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/request-changes
export async function requestMentorApplicationChanges(applicationId, { reason, items }) {
  return api(
    `/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/request-changes`,
    {
      method: 'POST',
      body: { reason, items },
    }
  );
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/reject
export async function rejectMentorApplication(applicationId, { reason }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/reject`, {
    method: 'POST',
    body: { reason },
  });
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/suspend
export async function suspendMentorApplication(applicationId, { reason }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/suspend`, {
    method: 'POST',
    body: { reason },
  });
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/reinstate
export async function reinstateMentorApplication(applicationId, { reason }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/reinstate`, {
    method: 'POST',
    body: { reason },
  });
}
