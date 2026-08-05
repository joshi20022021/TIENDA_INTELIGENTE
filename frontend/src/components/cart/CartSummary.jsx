import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/currency';

/**
 * Resumen del carrito: subtotal, total y acciones principales
 * (vaciar carrito, ir a checkout).
 */
function CartSummary({ subtotal, total, totalItems, onClearCart }) {
  return (
    <aside className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 h-fit">
      <h2 className="font-semibold text-gray-900 dark:text-white mb-4">
        Resumen de compra
      </h2>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-gray-600 dark:text-gray-300">
          <span>Productos ({totalItems})</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-gray-600 dark:text-gray-300">
          <span>Envío</span>
          <span className="text-green-600 dark:text-green-400">Gratis</span>
        </div>
      </div>

      <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
        <span className="font-semibold text-gray-900 dark:text-white">
          Total
        </span>
        <span className="text-xl font-bold text-gray-900 dark:text-white">
          {formatCurrency(total)}
        </span>
      </div>

      <Link
        to="/checkout"
        className="block text-center mt-6 px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
      >
        Proceder al pago
      </Link>

      <button
        type="button"
        onClick={onClearCart}
        className="w-full text-center mt-3 px-6 py-2.5 rounded-xl text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 focus:outline-none transition-colors"
      >
        Vaciar carrito
      </button>
    </aside>
  );
}

export default CartSummary;
