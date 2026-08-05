import api from './api';

/**
 * Obtiene las estadisticas del dashboard administrativo. Requiere
 * un token de administrador (agregado automaticamente por el
 * interceptor de api.js).
 */
export async function fetchDashboardStats() {
  const { data } = await api.get('/admin/dashboard');
  return data;
}
