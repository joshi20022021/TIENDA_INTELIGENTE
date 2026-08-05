import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Genera un JSON Web Token firmado con la clave secreta del entorno.
 * El payload incluye unicamente datos no sensibles del usuario
 * (nunca la contraseña ni su hash).
 */
export function generateToken(user) {
  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

/**
 * Verifica y decodifica un JWT. Lanza un error si el token es
 * invalido, esta mal formado o ha expirado; el llamador (authMiddleware)
 * es responsable de capturar ese error y responder 401.
 */
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
