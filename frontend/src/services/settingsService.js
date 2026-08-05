import api from './api';

export async function fetchStoreSettings() {
  const { data } = await api.get('/admin/settings');
  return data;
}

export async function updateStoreSettings(payload) {
  const { data } = await api.put('/admin/settings', payload);
  return data;
}
