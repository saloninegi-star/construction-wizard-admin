import { api, unwrapPage } from './api.js';

// GET {{baseUrl}}/api/v1/admin/products?page=0&size=20
export async function listProducts({ page = 0, size = 20 } = {}) {
  const res = await api('/api/v1/admin/products', {
    params: { page, size },
  });
  return unwrapPage(res, size);
}

// POST {{baseUrl}}/api/v1/admin/products/{{productId}}/approve
export async function approveProduct(productId) {
  return api(`/api/v1/admin/products/${encodeURIComponent(productId)}/approve`, {
    method: 'POST',
  });
}

// POST {{baseUrl}}/api/v1/admin/products/{{productId}}/reject
export async function rejectProduct(productId, { reason }) {
  return api(`/api/v1/admin/products/${encodeURIComponent(productId)}/reject`, {
    method: 'POST',
    body: { reason },
  });
}
