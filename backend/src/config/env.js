import dotenv from 'dotenv';

dotenv.config();

/**
 * Configuracion centralizada de variables de entorno.
 * Cualquier acceso a process.env en el resto de la app debe pasar por aqui,
 * para tener un unico punto de verdad y valores por defecto seguros.
 */
export const env = {
  port: Number(process.env.PORT) || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  recommendationProvider: process.env.RECOMMENDATION_PROVIDER || 'local',
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  ollamaModel: process.env.OLLAMA_MODEL || 'qwen3:4b',
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 100,
  maxMessageLength: Number(process.env.MAX_MESSAGE_LENGTH) || 500,

  // Autenticacion (JWT)
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',

  // Datos del administrador inicial (usados solo por el script createAdmin.js)
  adminName: process.env.ADMIN_NAME || 'Administrador',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
};

export const isProduction = env.nodeEnv === 'production';
export const isDevelopment = env.nodeEnv === 'development';

if (!env.jwtSecret) {
  console.warn(
    '[ADVERTENCIA] JWT_SECRET no esta definido en .env. La autenticacion no funcionara correctamente hasta que se configure.'
  );
}
