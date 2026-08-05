import api from './api';

export async function fetchAdminUsers(q = '') {
  const params = q ? { q } : {};
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function fetchAdminUserById(id) {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
}

export async function createAdminUser(userData) {
  const { data } = await api.post('/admin/users', userData);
  return data;
}

export async function updateAdminUser(id, changes) {
  const { data } = await api.put(`/admin/users/${id}`, changes);
  return data;
}

export async function updateAdminUserStatus(id, active) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { active });
  return data;
}

export async function updateAdminUserRole(id, role) {
  const { data } = await api.patch(`/admin/users/${id}/role`, { role });
  return data;
}

export async function deleteAdminUser(id) {
  const { data } = await api.delete(`/admin/users/${id}`);
  return data;
}
