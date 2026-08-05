import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/adminSettingsController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(authMiddleware, adminMiddleware);

router.get('/', getSettings);
router.put('/', updateSettings);

export default router;
