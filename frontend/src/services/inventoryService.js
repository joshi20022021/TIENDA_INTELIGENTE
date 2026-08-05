import api from './api';

/**
 * Obtiene el listado de inventario (stock, stock minimo, estado y
 * ultima actualizacion) de todos los productos activos.
 */
export async function fetchInventory() {
  const { data } = await api.get('/admin/inventory');
  return data;
}

/**
 * Obtiene el historial de movimientos. Si se indica productId,
 * filtra solo los movimientos de ese producto.
 */
export async function fetchMovements(productId = null) {
  const params = productId ? { productId } : {};
  const { data } = await api.get('/admin/inventory/movements', { params });
  return data;
}

/**
 * Registra un movimiento de inventario (ENTRADA, SALIDA o AJUSTE),
 * lo que actualiza automaticamente el stock del producto en el
 * backend.
 */
export async function createMovement({ productId, type, quantity, reason }) {
  const { data } = await api.post('/admin/inventory/movements', {
    productId,
    type,
    quantity,
    reason,
  });
  return data;
}
