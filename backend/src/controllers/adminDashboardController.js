import * as productService from '../services/productService.js';
import { getAllUsersRaw } from '../services/userService.js';
import { getOrderStats } from '../services/orderService.js';

const RECENT_PRODUCTS_LIMIT = 5;
const LOW_STOCK_LIMIT = 5;

/**
 * GET /api/admin/dashboard
 * Calcula estadisticas generales de la tienda para el panel
 * administrativo, todas sobre datos reales (productos, categorias,
 * usuarios y pedidos).
 */
export async function getDashboardStats(req, res, next) {
  try {
    const products = await productService.getAllProductsRaw();
    const categories = await productService.getAllCategories();
    const users = await getAllUsersRaw();

    const activeProducts = products.filter((p) => p.active);
    const outOfStockProducts = products.filter((p) => p.active && p.stock === 0);
    const lowStockProducts = products.filter(
      (p) => p.active && p.stock > 0 && p.stock <= (p.minimumStock ?? 5)
    );

    const recentProducts = [...products]
      .filter((p) => p.active)
      .sort((a, b) => b.id - a.id)
      .slice(0, RECENT_PRODUCTS_LIMIT)
      .map((p) => ({ id: p.id, name: p.name, category: p.category, price: p.price, stock: p.stock }));

    const lowestStockProducts = [...lowStockProducts, ...outOfStockProducts]
      .sort((a, b) => a.stock - b.stock)
      .slice(0, LOW_STOCK_LIMIT)
      .map((p) => ({ id: p.id, name: p.name, category: p.category, stock: p.stock }));

    const topRatedProducts = [...activeProducts]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, RECENT_PRODUCTS_LIMIT)
      .map((p) => ({ id: p.id, name: p.name, rating: p.rating, category: p.category }));

    const orderStats = await getOrderStats();

    const alerts = [];
    if (lowStockProducts.length > 0) {
      alerts.push({
        type: 'warning',
        message: `${lowStockProducts.length} producto${lowStockProducts.length === 1 ? '' : 's'} ${lowStockProducts.length === 1 ? 'tiene' : 'tienen'} poco stock.`,
      });
    }
    if (outOfStockProducts.length > 0) {
      alerts.push({
        type: 'error',
        message: `${outOfStockProducts.length} producto${outOfStockProducts.length === 1 ? '' : 's'} ${outOfStockProducts.length === 1 ? 'está' : 'están'} agotado${outOfStockProducts.length === 1 ? '' : 's'}.`,
      });
    }
    if (orderStats.pending > 0) {
      alerts.push({
        type: 'info',
        message: `${orderStats.pending} pedido${orderStats.pending === 1 ? '' : 's'} pendiente${orderStats.pending === 1 ? '' : 's'}.`,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalProducts: products.length,
          activeProducts: activeProducts.length,
          outOfStockProducts: outOfStockProducts.length,
          lowStockProducts: lowStockProducts.length,
          totalCategories: categories.length,
          totalUsers: users.length,
          totalOrders: orderStats.total,
          totalSales: orderStats.totalSales,
        },
        recentProducts,
        lowestStockProducts,
        topRatedProducts,
        recentOrders: orderStats.recentOrders,
        alerts,
      },
    });
  } catch (error) {
    next(error);
  }
}
