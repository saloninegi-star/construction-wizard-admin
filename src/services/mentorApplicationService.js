import { api, unwrapPage } from './api.js';

// GET {{baseUrl}}/api/v1/admin/mentor-applications?page=0&size=20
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

// GET {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/documents/{{documentId}}/file
export async function downloadMentorDocument(applicationId, documentId) {
  return api(
    `/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/documents/${encodeURIComponent(documentId)}/file`,
    { responseType: 'blob' }
  );
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/approve
export async function approveMentorApplication(applicationId, { notes }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/approve`, {
    method: 'POST',
    body: { notes },
  });
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/request-changes
export async function requestMentorApplicationChanges(applicationId, { notes }) {
  return api(
    `/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/request-changes`,
    {
      method: 'POST',
      body: { notes },
    }
  );
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/reject
export async function rejectMentorApplication(applicationId, { notes }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/reject`, {
    method: 'POST',
    body: { notes },
  });
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/reopen
export async function reopenMentorApplication(applicationId, { notes }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/reopen`, {
    method: 'POST',
    body: { notes },
  });
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/suspend
export async function suspendMentorApplication(applicationId, { notes }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/suspend`, {
    method: 'POST',
    body: { notes },
  });
}

// POST {{baseUrl}}/api/v1/admin/mentor-applications/{{applicationId}}/reinstate
export async function reinstateMentorApplication(applicationId, { notes }) {
  return api(`/api/v1/admin/mentor-applications/${encodeURIComponent(applicationId)}/reinstate`, {
    method: 'POST',
    body: { notes },
  });
}
