import * as orderService from '../services/orderService.js';
import { AppError } from '../middleware/errorHandler.js';
import { logAction, AUDIT_ACTIONS } from '../services/auditService.js';

function parseId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    throw new AppError('El id del pedido debe ser numérico.', 400);
  }
  return Number(rawId);
}

/**
 * GET /api/admin/orders
 * Admite ?status= y ?q= (busca por id o nombre de cliente).
 */
export async function getOrders(req, res, next) {
  try {
    const { status, q } = req.query;

    if (status && !orderService.ORDER_STATUSES.includes(status)) {
      throw new AppError(`El estado debe ser uno de: ${orderService.ORDER_STATUSES.join(', ')}.`, 400);
    }

    const orders = await orderService.getAllOrders({ status, q });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/orders/:id
 */
export async function getOrderById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const order = await orderService.getOrderById(id);

    if (!order) {
      throw new AppError(`Pedido con id ${id} no encontrado.`, 404);
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/orders/:id/status
 * Body: { status: 'PENDING'|'CONFIRMED'|'PREPARING'|'SHIPPED'|'DELIVERED'|'CANCELLED' }
 */
export async function updateOrderStatus(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const { status } = req.body;

    if (!status || !orderService.ORDER_STATUSES.includes(status)) {
      throw new AppError(`El campo "status" debe ser uno de: ${orderService.ORDER_STATUSES.join(', ')}.`, 422);
    }

    const updated = await orderService.updateOrderStatus(id, status);
    if (!updated) {
      throw new AppError(`Pedido con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_ORDER_STATUS,
      entity: 'ORDER',
      entityId: updated.id,
      description: `Se cambió el estado del pedido #${updated.id} a ${status}.`,
    });

    res.status(200).json({
      success: true,
      message: 'Estado del pedido actualizado correctamente.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/orders/:id/cancel
 * Atajo para cancelar un pedido (equivale a status=CANCELLED),
 * restituyendo el stock de los productos.
 */
export async function cancelOrder(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const updated = await orderService.updateOrderStatus(id, 'CANCELLED');

    if (!updated) {
      throw new AppError(`Pedido con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_ORDER_STATUS,
      entity: 'ORDER',
      entityId: updated.id,
      description: `Se canceló el pedido #${updated.id}.`,
    });

    res.status(200).json({
      success: true,
      message: 'Pedido cancelado correctamente.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}
