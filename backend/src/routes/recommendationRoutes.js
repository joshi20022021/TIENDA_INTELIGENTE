import { Router } from 'express';
import { generateRecommendations } from '../controllers/recommendationController.js';
import { validateBody } from '../middleware/validateRequest.js';
import { env } from '../config/env.js';

const router = Router();

router.post(
  '/',
  validateBody({
    message: {
      required: true,
      type: 'string',
      minLength: 3,
      maxLength: env.maxMessageLength,
    },
  }),
  generateRecommendations
);

export default router;
