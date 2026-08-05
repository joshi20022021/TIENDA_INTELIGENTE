import api from './api';

/**
 * Obtiene productos para el panel administrativo (incluye
 * inactivos). Admite filtros: q, category, brand, status
 * ('active'|'inactive'), minPrice, maxPrice, sort.
 */
export async function fetchAdminProducts(filters = {}) {
  const params = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params[key] = value;
    }
  });

  const { data } = await api.get('/admin/products', { params });
  return data;
}

export async function fetchAdminProductById(id) {
  const { data } = await api.get(`/admin/products/${id}`);
  return data;
}

export async function createAdminProduct(productData) {
  const { data } = await api.post('/admin/products', productData);
  return data;
}

export async function updateAdminProduct(id, changes) {
  const { data } = await api.put(`/admin/products/${id}`, changes);
  return data;
}

export async function updateAdminProductStatus(id, active) {
  const { data } = await api.patch(`/admin/products/${id}/status`, { active });
  return data;
}

export async function updateAdminProductStock(id, stock) {
  const { data } = await api.patch(`/admin/products/${id}/stock`, { stock });
  return data;
}

export async function deleteAdminProduct(id) {
  const { data } = await api.delete(`/admin/products/${id}`);
  return data;
}
