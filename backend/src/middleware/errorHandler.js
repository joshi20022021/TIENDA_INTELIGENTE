import { isDevelopment } from '../config/env.js';

/**
 * Clase de error personalizada para errores esperados de la aplicacion
 * (validaciones, recursos no encontrados, etc). Permite adjuntar un
 * statusCode HTTP explicito.
 */
export class AppError extends Error {
  constructor(message, statusCode = 400, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

/**
 * Middleware centralizado de manejo de errores.
 * Debe registrarse siempre al final de la cadena de middlewares en app.js.
 */
export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';

  if (statusCode >= 500) {
    console.error('[ERROR]', err);
  } else if (isDevelopment) {
    console.warn('[WARN]', message);
  }

  const response = {
    success: false,
    error: {
      message,
      statusCode,
    },
  };

  if (err.details) {
    response.error.details = err.details;
  }

  if (isDevelopment && statusCode >= 500) {
    response.error.stack = err.stack;
  }

  res.status(statusCode).json(response);
}
