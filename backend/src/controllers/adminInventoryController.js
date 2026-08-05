import * as inventoryService from '../services/inventoryService.js';
import { AppError } from '../middleware/errorHandler.js';
import { sanitizeString } from '../middleware/validateRequest.js';
import { logAction, AUDIT_ACTIONS } from '../services/auditService.js';

const VALID_TYPES = Object.values(inventoryService.MOVEMENT_TYPES);

/**
 * GET /api/admin/inventory
 * Lista el estado de inventario de todos los productos activos.
 */
export async function getInventory(req, res, next) {
  try {
    const inventory = await inventoryService.getInventoryList();
    res.status(200).json({ success: true, count: inventory.length, data: inventory });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/inventory/movements
 * Historial de movimientos. Admite ?productId=X para filtrar por
 * producto.
 */
export async function getMovements(req, res, next) {
  try {
    const { productId } = req.query;
    const movements = await inventoryService.getMovements(productId || null);
    res.status(200).json({ success: true, count: movements.length, data: movements });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/inventory/movements
 * Body: { productId, type: 'ENTRADA'|'SALIDA'|'AJUSTE', quantity, reason }
 * Registra un movimiento y actualiza el stock del producto.
 */
export async function createMovement(req, res, next) {
  try {
    const { productId, type, quantity, reason } = req.body;

    if (!productId || !/^\d+$/.test(String(productId))) {
      throw new AppError('El campo "productId" es obligatorio y debe ser numérico.', 422);
    }

    if (!type || !VALID_TYPES.includes(type)) {
      throw new AppError(`El campo "type" debe ser uno de: ${VALID_TYPES.join(', ')}.`, 422);
    }

    const numericQuantity = Number(quantity);
    if (quantity === undefined || Number.isNaN(numericQuantity) || numericQuantity < 0) {
      throw new AppError('El campo "quantity" es obligatorio y debe ser un número mayor o igual a 0.', 422);
    }

    if (reason && reason.length > 300) {
      throw new AppError('El motivo no debe superar 300 caracteres.', 422);
    }

    const { movement, product } = await inventoryService.registerMovement({
      productId: Number(productId),
      type,
      quantity: numericQuantity,
      reason: reason ? sanitizeString(reason) : '',
      createdBy: req.user.id,
    });

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_STOCK,
      entity: 'PRODUCT',
      entityId: product.id,
      description: `Movimiento ${type} de ${numericQuantity} unidades para "${product.name}". Stock actual: ${product.stock}.`,
    });

    res.status(201).json({
      success: true,
      message: 'Movimiento registrado correctamente.',
      data: { movement, product },
    });
  } catch (error) {
    next(error);
  }
}
