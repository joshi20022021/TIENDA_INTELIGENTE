import * as productService from '../services/productService.js';
import { AppError } from '../middleware/errorHandler.js';
import { sanitizeString } from '../middleware/validateRequest.js';
import { logAction, AUDIT_ACTIONS } from '../services/auditService.js';

const MAX_NAME_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_SHORT_DESCRIPTION_LENGTH = 200;
const VALID_IMAGE_PATTERN = /^https?:\/\/.+/i;

/**
 * Valida los campos de un producto para creacion o edicion. Lanza
 * AppError(422, details) con la lista de errores si algo no es
 * valido. Se usa tanto en createProduct como en updateProduct para
 * no depender unicamente de la validacion del frontend.
 *
 * `partial` permite que updateProduct valide solo los campos que
 * realmente vienen en el body (edicion parcial), mientras que la
 * creacion siempre exige los campos obligatorios.
 */
function validateProductData(data, { partial = false } = {}) {
  const errors = [];

  const has = (field) => Object.prototype.hasOwnProperty.call(data, field);

  if (!partial || has('name')) {
    if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
      errors.push('El nombre es obligatorio.');
    } else if (data.name.trim().length > MAX_NAME_LENGTH) {
      errors.push(`El nombre no debe superar ${MAX_NAME_LENGTH} caracteres.`);
    }
  }

  if (!partial || has('description')) {
    if (!data.description || typeof data.description !== 'string' || data.description.trim().length === 0) {
      errors.push('La descripción completa es obligatoria.');
    } else if (data.description.trim().length > MAX_DESCRIPTION_LENGTH) {
      errors.push(`La descripción no debe superar ${MAX_DESCRIPTION_LENGTH} caracteres.`);
    }
  }

  if (has('shortDescription') && data.shortDescription && data.shortDescription.length > MAX_SHORT_DESCRIPTION_LENGTH) {
    errors.push(`La descripción corta no debe superar ${MAX_SHORT_DESCRIPTION_LENGTH} caracteres.`);
  }

  if (!partial || has('price')) {
    const price = Number(data.price);
    if (data.price === undefined || data.price === null || Number.isNaN(price)) {
      errors.push('El precio es obligatorio y debe ser numérico.');
    } else if (price <= 0) {
      errors.push('El precio debe ser mayor que cero.');
    }
  }

  if (!partial || has('category')) {
    if (!data.category || typeof data.category !== 'string' || data.category.trim().length === 0) {
      errors.push('La categoría es obligatoria.');
    }
  }

  if (!partial || has('stock')) {
    const stock = Number(data.stock);
    if (data.stock === undefined || data.stock === null || Number.isNaN(stock)) {
      errors.push('El stock es obligatorio y debe ser numérico.');
    } else if (stock < 0) {
      errors.push('El stock no puede ser negativo.');
    }
  }

  if (!partial || has('image')) {
    if (!data.image || typeof data.image !== 'string' || !VALID_IMAGE_PATTERN.test(data.image.trim())) {
      errors.push('La imagen debe ser una URL válida (http o https).');
    }
  }

  if (has('rating')) {
    const rating = Number(data.rating);
    if (Number.isNaN(rating) || rating < 0 || rating > 5) {
      errors.push('La calificación debe ser un número entre 0 y 5.');
    }
  }

  if (has('tags') && data.tags !== undefined && !Array.isArray(data.tags)) {
    errors.push('Las etiquetas deben ser un arreglo de texto.');
  }

  if (has('complementaryCategories') && data.complementaryCategories !== undefined && !Array.isArray(data.complementaryCategories)) {
    errors.push('Las categorías complementarias deben ser un arreglo de texto.');
  }

  if (has('specifications') && data.specifications !== undefined && typeof data.specifications !== 'object') {
    errors.push('Las especificaciones deben ser un objeto clave-valor.');
  }

  return errors;
}

/**
 * Sanitiza los campos de texto de un producto (elimina HTML basico
 * y recorta espacios), sin mutar el objeto original.
 */
function sanitizeProductData(data) {
  const sanitized = { ...data };

  if (typeof sanitized.name === 'string') sanitized.name = sanitizeString(sanitized.name);
  if (typeof sanitized.description === 'string') sanitized.description = sanitizeString(sanitized.description);
  if (typeof sanitized.shortDescription === 'string') sanitized.shortDescription = sanitizeString(sanitized.shortDescription);
  if (typeof sanitized.category === 'string') sanitized.category = sanitizeString(sanitized.category);
  if (typeof sanitized.subcategory === 'string') sanitized.subcategory = sanitizeString(sanitized.subcategory);
  if (typeof sanitized.brand === 'string') sanitized.brand = sanitizeString(sanitized.brand);
  if (typeof sanitized.image === 'string') sanitized.image = sanitizeString(sanitized.image);
  if (Array.isArray(sanitized.tags)) sanitized.tags = sanitized.tags.map((t) => sanitizeString(String(t)));
  if (Array.isArray(sanitized.complementaryCategories)) {
    sanitized.complementaryCategories = sanitized.complementaryCategories.map((c) => sanitizeString(String(c)));
  }

  return sanitized;
}

function parseId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    throw new AppError('El id del producto debe ser numérico.', 400);
  }
  return Number(rawId);
}

/**
 * GET /api/admin/products
 * Lista TODOS los productos (incluye inactivos), para que el
 * administrador pueda gestionarlos. Admite los mismos filtros que
 * el catalogo publico, mas un filtro explicito por estado (status).
 */
export async function getAdminProducts(req, res, next) {
  try {
    const { category, brand, status, minPrice, maxPrice, sort, q } = req.query;

    let products = await productService.getAllProductsRaw();

    if (q) {
      const term = q.toLowerCase().trim();
      products = products.filter(
        (p) => p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term)
      );
    }

    if (status === 'active') {
      products = products.filter((p) => p.active);
    } else if (status === 'inactive') {
      products = products.filter((p) => !p.active);
    }

    products = productService.applyFilters(products, {
      category,
      brand,
      minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
    });

    products = productService.sortProducts(products, sort);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/products/:id
 * Obtiene un producto por id, incluyendo inactivos (a diferencia
 * del endpoint publico /api/products/:id). Uso exclusivo del
 * formulario de edicion del panel administrativo.
 */
export async function getAdminProductById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const products = await productService.getAllProductsRaw();
    const product = products.find((p) => p.id === id);

    if (!product) {
      throw new AppError(`Producto con id ${id} no encontrado.`, 404);
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/products
 */
export async function createProduct(req, res, next) {
  try {
    const errors = validateProductData(req.body);
    if (errors.length > 0) {
      throw new AppError('Error de validación en el producto.', 422, errors);
    }

    const duplicate = await productService.findProductByName(req.body.name);
    if (duplicate) {
      throw new AppError(`Ya existe un producto con el nombre "${req.body.name}".`, 409);
    }

    const sanitized = sanitizeProductData(req.body);
    const product = await productService.createProduct(sanitized);

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.CREATE_PRODUCT,
      entity: 'PRODUCT',
      entityId: product.id,
      description: `Se creó el producto "${product.name}".`,
    });

    res.status(201).json({
      success: true,
      message: 'Producto creado correctamente.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/products/:id
 */
export async function updateProduct(req, res, next) {
  try {
    const id = parseId(req.params.id);

    const errors = validateProductData(req.body, { partial: true });
    if (errors.length > 0) {
      throw new AppError('Error de validación en el producto.', 422, errors);
    }

    if (req.body.name) {
      const duplicate = await productService.findProductByName(req.body.name, id);
      if (duplicate) {
        throw new AppError(`Ya existe otro producto con el nombre "${req.body.name}".`, 409);
      }
    }

    const sanitized = sanitizeProductData(req.body);
    const updated = await productService.updateProduct(id, sanitized);

    if (!updated) {
      throw new AppError(`Producto con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_PRODUCT,
      entity: 'PRODUCT',
      entityId: updated.id,
      description: `Se actualizó el producto "${updated.name}".`,
    });

    res.status(200).json({
      success: true,
      message: 'Producto actualizado correctamente.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/products/:id/status
 * Body: { active: boolean }
 */
export async function updateProductStatus(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const { active } = req.body;

    if (typeof active !== 'boolean') {
      throw new AppError('El campo "active" es obligatorio y debe ser booleano.', 422);
    }

    const updated = await productService.setProductStatus(id, active);
    if (!updated) {
      throw new AppError(`Producto con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_PRODUCT_STATUS,
      entity: 'PRODUCT',
      entityId: updated.id,
      description: `Se ${active ? 'activo' : 'desactivo'} el producto "${updated.name}".`,
    });

    res.status(200).json({
      success: true,
      message: active ? 'Producto activado correctamente.' : 'Producto desactivado correctamente.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/products/:id/stock
 * Body: { stock: number }
 */
export async function updateProductStock(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const stock = Number(req.body.stock);

    if (req.body.stock === undefined || Number.isNaN(stock)) {
      throw new AppError('El campo "stock" es obligatorio y debe ser numérico.', 422);
    }

    if (stock < 0) {
      throw new AppError('El stock no puede ser negativo.', 422);
    }

    const updated = await productService.setProductStock(id, stock);
    if (!updated) {
      throw new AppError(`Producto con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_STOCK,
      entity: 'PRODUCT',
      entityId: updated.id,
      description: `Se actualizó el stock de "${updated.name}" a ${updated.stock} unidades.`,
    });

    res.status(200).json({
      success: true,
      message: 'Stock actualizado correctamente.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/admin/products/:id
 * Elimina el producto de forma logica (active: false).
 */
export async function deleteProduct(req, res, next) {
  try {
    const id = parseId(req.params.id);

    const updated = await productService.deleteProductLogical(id);
    if (!updated) {
      throw new AppError(`Producto con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.DELETE_PRODUCT,
      entity: 'PRODUCT',
      entityId: updated.id,
      description: `Se eliminó el producto "${updated.name}".`,
    });

    res.status(200).json({
      success: true,
      message: 'Producto eliminado correctamente.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}
