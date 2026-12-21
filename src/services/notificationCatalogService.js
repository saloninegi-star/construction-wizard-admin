import { api } from './api.js';

// GET {{baseUrl}}/api/v1/admin/notification-catalog
export async function getNotificationCatalog() {
  const res = await api('/api/v1/admin/notification-catalog');
  return res?.data ?? res;
}
