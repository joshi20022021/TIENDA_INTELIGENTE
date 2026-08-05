import { AppError } from './errorHandler.js';

/**
 * Middleware de autorizacion por rol. Debe usarse SIEMPRE despues
 * de authMiddleware, ya que depende de req.user.
 *
 * Responde 403 si el usuario autenticado no tiene rol ADMIN.
 */
export function adminMiddleware(req, res, next) {
  if (!req.user) {
    return next(new AppError('No se encontró información de autenticación.', 401));
  }

  if (req.user.role !== 'ADMIN') {
    return next(new AppError('No tienes permisos de administrador para realizar esta acción.', 403));
  }

  next();
}
