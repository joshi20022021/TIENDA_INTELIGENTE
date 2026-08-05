import { Router } from 'express';
import { getDashboardStats } from '../controllers/adminDashboardController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.get('/', authMiddleware, adminMiddleware, getDashboardStats);

export default router;
