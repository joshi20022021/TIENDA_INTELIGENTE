import api from './api';

/**
 * Obtiene el registro de auditoria de acciones administrativas.
 * Admite ?action= y ?adminId= para filtrar.
 */
export async function fetchAuditLog({ action = '', adminId = '' } = {}) {
  const params = {};
  if (action) params.action = action;
  if (adminId) params.adminId = adminId;
  const { data } = await api.get('/admin/audit', { params });
  return data;
}
