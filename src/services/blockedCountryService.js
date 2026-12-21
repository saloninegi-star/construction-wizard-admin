import { api } from './api.js';

// GET {{baseUrl}}/api/v1/admin/blocked-countries
export async function listBlockedCountries() {
  const res = await api('/api/v1/admin/blocked-countries');
  const payload = res?.data ?? res ?? [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.content)) return payload.content;
  if (Array.isArray(payload.items)) return payload.items;
  return [];
}

// PUT {{baseUrl}}/api/v1/admin/blocked-countries/{{countryCode}}
export async function upsertBlockedCountry(countryCode, { reason }) {
  return api(`/api/v1/admin/blocked-countries/${encodeURIComponent(countryCode)}`, {
    method: 'PUT',
    body: { reason },
  });
}

// DELETE {{baseUrl}}/api/v1/admin/blocked-countries/{{countryCode}}
export async function deleteBlockedCountry(countryCode) {
  return api(`/api/v1/admin/blocked-countries/${encodeURIComponent(countryCode)}`, {
    method: 'DELETE',
  });
}
