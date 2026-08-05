import { Router } from 'express';
import { createOrder, getMyOrders } from '../controllers/orderController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

// Cualquier usuario autenticado (CLIENT o ADMIN) puede crear pedidos
// propios y consultar su propio historial.
router.use(authMiddleware);

router.post('/', createOrder);
router.get('/my', getMyOrders);

export default router;
