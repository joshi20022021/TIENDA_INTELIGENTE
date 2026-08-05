import * as categoryService from '../services/categoryService.js';
import { AppError } from '../middleware/errorHandler.js';
import { sanitizeString } from '../middleware/validateRequest.js';
import { logAction, AUDIT_ACTIONS } from '../services/auditService.js';

const MAX_NAME_LENGTH = 60;
const MAX_DESCRIPTION_LENGTH = 500;

function parseId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    throw new AppError('El id de la categoría debe ser numérico.', 400);
  }
  return Number(rawId);
}

function validateCategoryData(data, { partial = false } = {}) {
  const errors = [];
  const has = (field) => Object.prototype.hasOwnProperty.call(data, field);

  if (!partial || has('name')) {
    if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
      errors.push('El nombre de la categoría es obligatorio.');
    } else if (data.name.trim().length > MAX_NAME_LENGTH) {
      errors.push(`El nombre no debe superar ${MAX_NAME_LENGTH} caracteres.`);
    }
  }

  if (has('description') && data.description && data.description.length > MAX_DESCRIPTION_LENGTH) {
    errors.push(`La descripción no debe superar ${MAX_DESCRIPTION_LENGTH} caracteres.`);
  }

  if (has('image') && data.image && !/^https?:\/\/.+/i.test(data.image.trim())) {
    errors.push('La imagen debe ser una URL válida (http o https).');
  }

  return errors;
}

/**
 * GET /api/admin/categories
 * Lista todas las categorias (incluye inactivas) con el conteo de
 * productos asociados a cada una.
 */
export async function getAdminCategories(req, res, next) {
  try {
    const categories = await categoryService.getAdminCategories();
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/categories
 */
export async function createCategory(req, res, next) {
  try {
    const errors = validateCategoryData(req.body);
    if (errors.length > 0) {
      throw new AppError('Error de validación en la categoría.', 422, errors);
    }

    const duplicate = await categoryService.findCategoryByName(req.body.name);
    if (duplicate) {
      throw new AppError(`Ya existe una categoría con el nombre "${req.body.name}".`, 409);
    }

    const category = await categoryService.createCategory({
      name: sanitizeString(req.body.name),
      description: sanitizeString(req.body.description || ''),
      image: sanitizeString(req.body.image || ''),
      active: req.body.active !== undefined ? Boolean(req.body.active) : true,
    });

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.CREATE_CATEGORY,
      entity: 'CATEGORY',
      entityId: category.id,
      description: `Se creó la categoría "${category.name}".`,
    });

    res.status(201).json({
      success: true,
      message: 'Categoría creada correctamente.',
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/categories/:id
 */
export async function updateCategory(req, res, next) {
  try {
    const id = parseId(req.params.id);

    const errors = validateCategoryData(req.body, { partial: true });
    if (errors.length > 0) {
      throw new AppError('Error de validación en la categoría.', 422, errors);
    }

    if (req.body.name) {
      const duplicate = await categoryService.findCategoryByName(req.body.name, id);
      if (duplicate) {
        throw new AppError(`Ya existe otra categoría con el nombre "${req.body.name}".`, 409);
      }
    }

    const changes = { ...req.body };
    if (typeof changes.name === 'string') changes.name = sanitizeString(changes.name);
    if (typeof changes.description === 'string') changes.description = sanitizeString(changes.description);
    if (typeof changes.image === 'string') changes.image = sanitizeString(changes.image);

    const updated = await categoryService.updateCategory(id, changes);
    if (!updated) {
      throw new AppError(`Categoría con id ${id} no encontrada.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_CATEGORY,
      entity: 'CATEGORY',
      entityId: updated.id,
      description: `Se actualizo la categoria "${updated.name}".`,
    });

    res.status(200).json({
      success: true,
      message: 'Categoría actualizada correctamente.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/categories/:id/status
 * Body: { active: boolean }
 */
export async function updateCategoryStatus(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const { active } = req.body;

    if (typeof active !== 'boolean') {
      throw new AppError('El campo "active" es obligatorio y debe ser booleano.', 422);
    }

    const updated = await categoryService.setCategoryStatus(id, active);
    if (!updated) {
      throw new AppError(`Categoría con id ${id} no encontrada.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_CATEGORY_STATUS,
      entity: 'CATEGORY',
      entityId: updated.id,
      description: `Se ${active ? 'activo' : 'desactivo'} la categoria "${updated.name}".`,
    });

    res.status(200).json({
      success: true,
      message: active ? 'Categoría activada correctamente.' : 'Categoría desactivada correctamente.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/admin/categories/:id
 * Rechaza la eliminacion si la categoria tiene productos asociados,
 * para evitar dejar productos con una categoria inexistente.
 */
export async function deleteCategory(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const result = await categoryService.deleteCategory(id);

    if (!result.deleted) {
      if (result.reason === 'NOT_FOUND') {
        throw new AppError(`Categoría con id ${id} no encontrada.`, 404);
      }
      throw new AppError(
        `No se puede eliminar "${result.category.name}" porque tiene productos asociados. Desactívala en su lugar.`,
        409
      );
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.DELETE_CATEGORY,
      entity: 'CATEGORY',
      entityId: result.category.id,
      description: `Se elimino la categoria "${result.category.name}".`,
    });

    res.status(200).json({
      success: true,
      message: 'Categoría eliminada correctamente.',
      data: result.category,
    });
  } catch (error) {
    next(error);
  }
}
