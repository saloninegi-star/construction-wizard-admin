import { api, unwrapPage } from './api.js';

// GET {{baseUrl}}/api/v1/admin/lms/overview
export async function getLmsOverview() {
  const res = await api('/api/v1/admin/lms/overview');
  return res?.data ?? res;
}

// GET {{baseUrl}}/api/v1/admin/lms/courses?page=0&size=20
export async function listCourses({ page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/lms/courses', {
    params: { page, size },
  });
  return unwrapPage(res, size);
}

// GET {{baseUrl}}/api/v1/admin/lms/webinars?page=0&size=20
export async function listWebinars({ page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/lms/webinars', {
    params: { page, size },
  });
  return unwrapPage(res, size);
}

// GET {{baseUrl}}/api/v1/admin/lms/physical-classes?page=0&size=20
export async function listPhysicalClasses({ page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/lms/physical-classes', {
    params: { page, size },
  });
  return unwrapPage(res, size);
}

// GET {{baseUrl}}/api/v1/admin/lms/transactions?page=0&size=20
export async function listTransactions({ page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/lms/transactions', {
    params: { page, size },
  });
  return unwrapPage(res, size);
}
