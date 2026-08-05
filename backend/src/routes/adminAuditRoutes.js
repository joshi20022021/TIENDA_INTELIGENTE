import { Router } from 'express';
import { getAuditLog } from '../controllers/adminAuditController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(authMiddleware, adminMiddleware);
router.get('/', getAuditLog);

export default router;
