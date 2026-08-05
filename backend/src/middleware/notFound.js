/**
 * Middleware para rutas no encontradas.
 * Se ejecuta cuando ninguna ruta registrada coincide con la solicitud.
 */
export function notFound(req, res, next) {
  const error = new Error(`Ruta no encontrada: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}
