import { Router } from 'express';
import { getInventory, getMovements, createMovement } from '../controllers/adminInventoryController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(authMiddleware, adminMiddleware);

router.get('/', getInventory);
router.get('/movements', getMovements);
router.post('/movements', createMovement);

export default router;
