import { Router } from 'express';
import {
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/adminOrderController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(authMiddleware, adminMiddleware);

router.get('/', getOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);
router.patch('/:id/cancel', cancelOrder);

export default router;
