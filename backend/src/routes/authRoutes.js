import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, getProfile, logout } from '../controllers/authController.js';
import { validateBody } from '../middleware/validateRequest.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

/**
 * Limite estricto de intentos de login por IP, para mitigar ataques
 * de fuerza bruta contra las contraseñas de los usuarios.
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Demasiados intentos de inicio de sesión. Intenta de nuevo en unos minutos.',
      statusCode: 429,
    },
  },
});

router.post(
  '/login',
  loginLimiter,
  validateBody({
    email: { required: true, type: 'string', maxLength: 150 },
    password: { required: true, type: 'string', maxLength: 200 },
  }),
  login
);

router.get('/profile', authMiddleware, getProfile);
router.post('/logout', authMiddleware, logout);

export default router;
