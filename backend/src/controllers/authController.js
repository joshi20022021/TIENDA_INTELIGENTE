import * as authService from '../services/authService.js';
import { logAction, AUDIT_ACTIONS } from '../services/auditService.js';

/**
 * POST /api/auth/login
 * Recibe { email, password } y devuelve un token JWT junto con los
 * datos publicos del usuario si las credenciales son correctas.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { token, user } = await authService.login(email, password);

    if (user.role === 'ADMIN') {
      logAction({
        adminId: user.id,
        adminEmail: user.email,
        action: AUDIT_ACTIONS.LOGIN,
        entity: 'USER',
        entityId: user.id,
        description: 'Inicio de sesión de administrador.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Inicio de sesión exitoso',
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/profile
 * Requiere authMiddleware. Devuelve la informacion actual del
 * usuario autenticado (a partir del id contenido en el token).
 */
export async function getProfile(req, res, next) {
  try {
    const user = await authService.getProfile(req.user.id);

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/logout
 * Con JWT sin estado, el backend no mantiene sesiones que invalidar;
 * el cierre de sesion real ocurre en el cliente al eliminar el
 * token almacenado. Este endpoint existe para completar el flujo y
 * dejar preparado el lugar donde, en el futuro, se podria registrar
 * el cierre de sesion o invalidar el token en una lista negra.
 */
export async function logout(req, res) {
  res.status(200).json({
    success: true,
    message: 'Sesión cerrada correctamente.',
  });
}
