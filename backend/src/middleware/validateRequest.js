import { AppError } from './errorHandler.js';

/**
 * Sanitiza una cadena de texto eliminando etiquetas HTML basicas
 * y recortando espacios. Proteccion basica contra inyeccion de markup.
 */
export function sanitizeString(value) {
  if (typeof value !== 'string') return value;
  return value.replace(/<[^>]*>?/g, '').trim();
}

/**
 * Valida un objeto de datos (body o query) contra un conjunto de
 * reglas simples y devuelve la lista de errores encontrados, junto
 * con los valores ya normalizados (sanitizados/convertidos).
 * Reutilizada por validateBody y validateQuery.
 */
function runValidation(data, rules) {
  const errors = [];
  const output = { ...data };

  for (const [field, rule] of Object.entries(rules)) {
    let value = output[field];

    if (rule.required && (value === undefined || value === null || value === '')) {
      errors.push(`El campo "${field}" es obligatorio.`);
      continue;
    }

    if (value === undefined || value === null || value === '') continue;

    if (rule.type === 'string' && typeof value !== 'string') {
      errors.push(`El campo "${field}" debe ser texto.`);
      continue;
    }

    if (rule.type === 'number') {
      const numericValue = Number(value);
      if (Number.isNaN(numericValue)) {
        errors.push(`El campo "${field}" debe ser numerico.`);
        continue;
      }
      if (rule.min !== undefined && numericValue < rule.min) {
        errors.push(`El campo "${field}" debe ser mayor o igual a ${rule.min}.`);
        continue;
      }
      if (rule.max !== undefined && numericValue > rule.max) {
        errors.push(`El campo "${field}" debe ser menor o igual a ${rule.max}.`);
        continue;
      }
      output[field] = numericValue;
    }

    if (rule.type === 'string') {
      value = sanitizeString(value);
      output[field] = value;

      if (rule.minLength && value.length < rule.minLength) {
        errors.push(`El campo "${field}" debe tener al menos ${rule.minLength} caracteres.`);
      }

      if (rule.maxLength && value.length > rule.maxLength) {
        errors.push(`El campo "${field}" no debe superar ${rule.maxLength} caracteres.`);
      }

      if (rule.oneOf && !rule.oneOf.includes(value)) {
        errors.push(`El campo "${field}" debe ser uno de: ${rule.oneOf.join(', ')}.`);
      }
    }
  }

  return { errors, output };
}

/**
 * Middleware factory que valida el body de una solicitud contra un
 * conjunto de reglas simples. Cada regla puede definir:
 * - required: boolean
 * - type: 'string' | 'number' | 'boolean'
 * - maxLength / minLength: limites de longitud (solo strings)
 * - min / max: limites numericos (solo number)
 * - oneOf: lista de valores permitidos (solo strings)
 *
 * Ejemplo de uso:
 * validateBody({ message: { required: true, type: 'string', maxLength: 500 } })
 */
export function validateBody(rules) {
  return (req, res, next) => {
    const { errors, output } = runValidation(req.body || {}, rules);
    req.body = output;

    if (errors.length > 0) {
      return next(new AppError('Error de validación en la solicitud.', 422, errors));
    }

    next();
  };
}

/**
 * Middleware factory que valida los query params de una solicitud
 * con las mismas reglas que validateBody. Los valores validados y
 * normalizados (por ejemplo, numeros convertidos) se escriben de
 * vuelta en req.query.
 */
export function validateQuery(rules) {
  return (req, res, next) => {
    const { errors, output } = runValidation(req.query || {}, rules);
    req.query = output;

    if (errors.length > 0) {
      return next(new AppError('Error de validación en los parámetros de la solicitud.', 400, errors));
    }

    next();
  };
}
