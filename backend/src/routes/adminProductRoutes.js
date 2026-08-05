import { Router } from 'express';
import {
  getAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  updateProductStatus,
  updateProductStock,
  deleteProduct,
} from '../controllers/adminProductController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

// Todas las rutas de este archivo requieren sesion de administrador.
router.use(authMiddleware, adminMiddleware);

router.get('/', getAdminProducts);
router.get('/:id', getAdminProductById);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.patch('/:id/status', updateProductStatus);
router.patch('/:id/stock', updateProductStock);
router.delete('/:id', deleteProduct);

export default router;
