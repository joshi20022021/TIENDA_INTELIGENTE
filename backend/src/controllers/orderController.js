import * as orderService from '../services/orderService.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * POST /api/orders
 * Crea un pedido a partir de los items del carrito del usuario
 * autenticado (cualquier rol). El customerId/customerName se toman
 * del token, nunca del body, para evitar que un cliente cree
 * pedidos a nombre de otro usuario.
 */
export async function createOrder(req, res, next) {
  try {
    const { items, payment } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError('El pedido debe contener al menos un producto.', 422);
    }

    const order = await orderService.createOrder({
      customerId: req.user.id,
      customerName: req.user.name,
      items,
      payment,
    });

    res.status(201).json({
      success: true,
      message: 'Pedido creado correctamente.',
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/orders/my
 * Devuelve los pedidos del usuario autenticado.
 */
export async function getMyOrders(req, res, next) {
  try {
    const orders = await orderService.getOrdersByCustomer(req.user.id);
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
}
