import { Router } from 'express';
import {
  getProducts,
  getProductById,
  getProductsByCategory,
  searchProducts,
  getComplementaryForProducts,
} from '../controllers/productController.js';
import { validateQuery } from '../middleware/validateRequest.js';

const router = Router();

// El orden importa: las rutas especificas (search, category/:category,
// complementary) deben declararse antes de la ruta generica /:id.
router.get(
  '/',
  validateQuery({
    category: { type: 'string', maxLength: 60 },
    subcategory: { type: 'string', maxLength: 60 },
    brand: { type: 'string', maxLength: 60 },
    minPrice: { type: 'number', min: 0 },
    maxPrice: { type: 'number', min: 0 },
    minRating: { type: 'number', min: 0, max: 5 },
    sort: { type: 'string', oneOf: ['price-asc', 'price-desc', 'rating', ''] },
  }),
  getProducts
);
router.get(
  '/search',
  validateQuery({ q: { required: true, type: 'string', minLength: 1, maxLength: 200 } }),
  searchProducts
);
router.get(
  '/complementary',
  validateQuery({ ids: { required: true, type: 'string', maxLength: 200 } }),
  getComplementaryForProducts
);
router.get('/category/:category', getProductsByCategory);
router.get('/:id', getProductById);

export default router;
