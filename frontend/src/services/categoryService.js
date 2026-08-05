import api from './api';

/**
 * Servicio de categorias para el panel administrativo. El
 * catalogo publico ya tiene su propio fetchCategories en
 * productService.js (GET /api/categories); este archivo cubre las
 * operaciones administrativas de gestion.
 */
export async function fetchAdminCategories() {
  const { data } = await api.get('/admin/categories');
  return data;
}

export async function createCategory(categoryData) {
  const { data } = await api.post('/admin/categories', categoryData);
  return data;
}

export async function updateCategory(id, changes) {
  const { data } = await api.put(`/admin/categories/${id}`, changes);
  return data;
}

export async function updateCategoryStatus(id, active) {
  const { data } = await api.patch(`/admin/categories/${id}/status`, { active });
  return data;
}

export async function deleteCategory(id) {
  const { data } = await api.delete(`/admin/categories/${id}`);
  return data;
}
