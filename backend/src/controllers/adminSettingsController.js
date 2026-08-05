import * as settingsService from '../services/settingsService.js';
import { AppError } from '../middleware/errorHandler.js';
import { sanitizeString } from '../middleware/validateRequest.js';
import { logAction, AUDIT_ACTIONS } from '../services/auditService.js';

const MAX_TEXT = {
  storeName: 80,
  tagline: 160,
  supportEmail: 150,
  supportPhone: 40,
  address: 240,
  currency: 3,
  orderPrefix: 8,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_CURRENCIES = ['GTQ', 'USD', 'MXN', 'EUR'];

function validateSettings(data) {
  const errors = [];

  if (!data.storeName || typeof data.storeName !== 'string') {
    errors.push('El nombre de la tienda es obligatorio.');
  }

  for (const [field, maxLength] of Object.entries(MAX_TEXT)) {
    if (data[field] !== undefined && typeof data[field] === 'string' && data[field].trim().length > maxLength) {
      errors.push(`El campo "${field}" no debe superar ${maxLength} caracteres.`);
    }
  }

  if (data.supportEmail && !EMAIL_PATTERN.test(String(data.supportEmail).trim())) {
    errors.push('El correo de soporte no es valido.');
  }

  if (data.currency && !VALID_CURRENCIES.includes(data.currency)) {
    errors.push(`La moneda debe ser una de: ${VALID_CURRENCIES.join(', ')}.`);
  }

  const numericFields = ['taxRate', 'shippingCost', 'freeShippingThreshold', 'lowStockThreshold'];
  for (const field of numericFields) {
    const value = Number(data[field]);
    if (data[field] === undefined || Number.isNaN(value) || value < 0) {
      errors.push(`El campo "${field}" debe ser un numero mayor o igual a 0.`);
    }
  }

  if (Number(data.taxRate) > 100) {
    errors.push('El porcentaje de impuesto no debe superar 100.');
  }

  const booleanFields = [
    'allowGuestCheckout',
    'maintenanceMode',
    'featuredProductsEnabled',
    'recommendationsEnabled',
  ];
  for (const field of booleanFields) {
    if (typeof data[field] !== 'boolean') {
      errors.push(`El campo "${field}" debe ser verdadero o falso.`);
    }
  }

  return errors;
}

function normalizeSettings(data) {
  return {
    storeName: sanitizeString(data.storeName),
    tagline: sanitizeString(data.tagline || ''),
    supportEmail: sanitizeString(data.supportEmail || '').toLowerCase(),
    supportPhone: sanitizeString(data.supportPhone || ''),
    address: sanitizeString(data.address || ''),
    currency: sanitizeString(data.currency || 'GTQ').toUpperCase(),
    taxRate: Number(data.taxRate),
    shippingCost: Number(data.shippingCost),
    freeShippingThreshold: Number(data.freeShippingThreshold),
    lowStockThreshold: Number(data.lowStockThreshold),
    orderPrefix: sanitizeString(data.orderPrefix || 'TI').toUpperCase(),
    allowGuestCheckout: Boolean(data.allowGuestCheckout),
    maintenanceMode: Boolean(data.maintenanceMode),
    featuredProductsEnabled: Boolean(data.featuredProductsEnabled),
    recommendationsEnabled: Boolean(data.recommendationsEnabled),
  };
}

export async function getSettings(req, res, next) {
  try {
    const settings = await settingsService.getSettings();
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const payload = normalizeSettings(req.body || {});
    const errors = validateSettings(payload);

    if (errors.length > 0) {
      throw new AppError('Error de validacion en la configuracion.', 422, errors);
    }

    const settings = await settingsService.updateSettings(payload, req.user.id);

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_SETTINGS,
      entity: 'SETTINGS',
      entityId: 1,
      description: `Se actualizo la configuracion de "${settings.storeName}".`,
    });

    res.status(200).json({
      success: true,
      message: 'Configuracion actualizada correctamente.',
      data: settings,
    });
  } catch (error) {
    next(error);
  }
}
