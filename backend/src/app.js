import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env, isDevelopment } from './config/env.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminDashboardRoutes from './routes/adminDashboardRoutes.js';
import adminProductRoutes from './routes/adminProductRoutes.js';
import adminCategoryRoutes from './routes/adminCategoryRoutes.js';
import adminInventoryRoutes from './routes/adminInventoryRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminOrderRoutes from './routes/adminOrderRoutes.js';
import adminUserRoutes from './routes/adminUserRoutes.js';
import adminAuditRoutes from './routes/adminAuditRoutes.js';
import adminSettingsRoutes from './routes/adminSettingsRoutes.js';

const app = express();

// Seguridad: cabeceras HTTP seguras
app.use(helmet());

// CORS: solo se permite el origen configurado (frontend)
app.use(
  cors({
    origin: env.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })
);

// Registro de solicitudes HTTP en consola
app.use(morgan(isDevelopment ? 'dev' : 'combined'));

// Parseo de JSON con limite de tamano para evitar payloads excesivos
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// JSON malformado en el body lanza un SyntaxError capturado por
// express.json(); se convierte aqui en un error 400 controlado en
// vez de dejarlo caer como un 500 generico.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: { message: 'El cuerpo de la solicitud no es un JSON válido.', statusCode: 400 },
    });
  }
  next(err);
});

// Limitacion basica de solicitudes por IP
const limiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Demasiadas solicitudes desde esta IP. Intenta nuevamente mas tarde.',
      statusCode: 429,
    },
  },
});
app.use('/api', limiter);

// Limitacion mas estricta para el agente de recomendaciones: cada
// solicitud puede invocar un modelo de IA externo (Ollama, OpenAI,
// etc.), por lo que es mas costosa que el resto de endpoints.
const recommendationsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      message: 'Demasiadas solicitudes al asistente. Espera un momento antes de intentar de nuevo.',
      statusCode: 429,
    },
  },
});
app.use('/api/recommendations', recommendationsLimiter);

// Endpoint de salud del servidor
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      recommendationProvider: env.recommendationProvider,
      timestamp: new Date().toISOString(),
    },
  });
});

// Rutas de la API
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin/dashboard', adminDashboardRoutes);
app.use('/api/admin/products', adminProductRoutes);
app.use('/api/admin/categories', adminCategoryRoutes);
app.use('/api/admin/inventory', adminInventoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/audit', adminAuditRoutes);
app.use('/api/admin/settings', adminSettingsRoutes);

// Middleware para rutas no encontradas (debe ir despues de las rutas)
app.use(notFound);

// Manejador centralizado de errores (siempre al final)
app.use(errorHandler);

export default app;
