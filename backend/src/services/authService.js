import bcrypt from 'bcryptjs';
import { findUserByEmail, findUserById, toPublicUser } from './userService.js';
import { generateToken } from '../utils/generateToken.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Valida las credenciales de un usuario y, si son correctas,
 * devuelve el usuario (sin password) junto con un JWT firmado.
 * Lanza AppError con mensajes genericos (no revela si el correo
 * existe o no) para no facilitar enumeracion de cuentas.
 */
export async function login(email, password) {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError('Correo o contraseña incorrectos.', 401);
  }

  if (!user.active) {
    throw new AppError('Esta cuenta está desactivada. Contacta al administrador.', 403);
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    throw new AppError('Correo o contraseña incorrectos.', 401);
  }

  const token = generateToken(user);

  return { token, user: toPublicUser(user) };
}

/**
 * Obtiene el perfil publico de un usuario a partir de su id
 * (extraido del token ya validado por authMiddleware).
 */
export async function getProfile(userId) {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError('Usuario no encontrado.', 404);
  }

  if (!user.active) {
    throw new AppError('Esta cuenta está desactivada.', 403);
  }

  return toPublicUser(user);
}
