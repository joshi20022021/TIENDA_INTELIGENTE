import { AppError } from '../middleware/errorHandler.js';
import * as productService from '../services/productService.js';
import * as recommendationService from '../services/recommendationService.js';
import * as categoryService from '../services/categoryService.js';

/**
 * GET /api/products
 * Soporta query params opcionales: category, subcategory, brand,
 * minPrice, maxPrice, sort, inStock, minRating.
 */
export async function getProducts(req, res, next) {
  try {
    const { category, subcategory, brand, minPrice, maxPrice, sort, inStock, minRating } =
      req.query;

    let products = await productService.getAllProducts();

    products = productService.applyFilters(products, {
      category,
      subcategory,
      brand,
      minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
      inStock: inStock === 'true',
      minRating: minRating !== undefined ? Number(minRating) : undefined,
    });

    products = productService.sortProducts(products, sort);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/products/:id
 */
export async function getProductById(req, res, next) {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      throw new AppError('El id del producto debe ser numerico.', 400);
    }

    const product = await productService.getProductById(id);

    if (!product) {
      throw new AppError(`Producto con id ${id} no encontrado.`, 404);
    }

    const relatedProducts = await productService.getRelatedProducts(id);

    res.status(200).json({
      success: true,
      data: { ...product, relatedProductsData: relatedProducts },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/products/category/:category
 */
export async function getProductsByCategory(req, res, next) {
  try {
    const { category } = req.params;

    if (category.length > 60) {
      throw new AppError('El nombre de categoría es demasiado largo.', 400);
    }

    const products = await productService.getProductsByCategory(category);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/products/search?q=texto
 */
export async function searchProducts(req, res, next) {
  try {
    const { q } = req.query;
    const products = await productService.searchProducts(q);

    res.status(200).json({
      success: true,
      count: products.length,
      query: q,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/products/complementary?ids=1,2,3
 * Devuelve productos complementarios sugeridos a partir de un
 * conjunto de productos (tipicamente los que estan en el carrito).
 * Reutiliza la misma logica que el agente de recomendaciones usa
 * para sugerir accesorios de las recomendaciones principales.
 */
export async function getComplementaryForProducts(req, res, next) {
  try {
    const { ids } = req.query;

    const productIds = String(ids)
      .split(',')
      .map((id) => Number(id.trim()))
      .filter((id) => !Number.isNaN(id));

    if (productIds.length === 0) {
      throw new AppError('El parámetro "ids" no contiene identificadores válidos.', 400);
    }

    const allProducts = await productService.getAllProducts();
    const sourceProducts = allProducts.filter((p) => productIds.includes(p.id));

    const complementary = await recommendationService.getComplementaryProducts(sourceProducts);

    res.status(200).json({
      success: true,
      count: complementary.length,
      data: complementary,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/categories
 */
export async function getCategories(req, res, next) {
  try {
    const categories = await categoryService.getPublicCategories();

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}
