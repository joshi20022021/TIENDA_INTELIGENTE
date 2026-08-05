import api from './api';

/**
 * Crea un pedido a partir de los items del carrito. Requiere sesion
 * activa (el backend toma el cliente del token, no del body).
 */
export async function createOrder(items, payment) {
  const { data } = await api.post('/orders', { items, payment });
  return data;
}

/**
 * Obtiene los pedidos del usuario autenticado.
 */
export async function fetchMyOrders() {
  const { data } = await api.get('/orders/my');
  return data;
}

/**
 * --- Panel administrativo ---
 */
export async function fetchAdminOrders(filters = {}) {
  const params = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params[key] = value;
    }
  });
  const { data } = await api.get('/admin/orders', { params });
  return data;
}

export async function fetchAdminOrderById(id) {
  const { data } = await api.get(`/admin/orders/${id}`);
  return data;
}

export async function updateOrderStatus(id, status) {
  const { data } = await api.patch(`/admin/orders/${id}/status`, { status });
  return data;
}

export async function cancelOrder(id) {
  const { data } = await api.patch(`/admin/orders/${id}/cancel`);
  return data;
}
