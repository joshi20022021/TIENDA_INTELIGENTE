import { verifyToken } from '../utils/generateToken.js';
import { AppError } from './errorHandler.js';

/**
 * Middleware de autenticacion. Espera un encabezado:
 *   Authorization: Bearer <token>
 *
 * Si el token es valido, agrega el usuario decodificado a
 * req.user (con id, name, email, role) y continua. Si falta el
 * encabezado, tiene un formato invalido, o el token no es valido
 * o expiro, responde 401 mediante el manejador centralizado de
 * errores.
 */
export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('No se proporcionó un token de autenticación.', 401));
  }

  const token = authHeader.slice('Bearer '.length).trim();

  if (!token) {
    return next(new AppError('No se proporcionó un token de autenticación.', 401));
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('La sesión ha expirado. Inicia sesión nuevamente.', 401));
    }
    return next(new AppError('Token de autenticación inválido.', 401));
  }
}
