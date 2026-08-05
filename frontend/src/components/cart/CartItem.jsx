import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/currency';
import { useCart } from '../../hooks/useCart';

/**
 * Renglon de un producto dentro del carrito. Permite modificar la
 * cantidad (respetando el stock guardado al momento de agregarlo) o
 * eliminarlo por completo. En pantallas pequeñas el precio total y
 * los controles se apilan debajo de la informacion del producto para
 * evitar overflow horizontal.
 */
function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();
  const atMaxStock = item.quantity >= item.stock;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 py-4 border-b border-gray-100 dark:border-gray-800 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link to={`/producto/${item.id}`} className="shrink-0">
          <img
            src={item.image}
            alt={item.name}
            className="w-20 h-20 object-cover rounded-xl bg-gray-100 dark:bg-gray-800"
          />
        </Link>

        <div className="flex-1 min-w-0 sm:hidden">
          <Link
            to={`/producto/${item.id}`}
            className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 line-clamp-1"
          >
            {item.name}
          </Link>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {formatCurrency(item.price)} c/u
          </p>
        </div>
      </div>

      <div className="hidden sm:block flex-1 min-w-0">
        <Link
          to={`/producto/${item.id}`}
          className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 line-clamp-1"
        >
          {item.name}
        </Link>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {formatCurrency(item.price)} c/u
        </p>
        {atMaxStock && (
          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
            Alcanzaste el máximo de stock disponible ({item.stock})
          </p>
        )}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
        <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shrink-0">
          <button
            type="button"
            onClick={() => updateQuantity(item.id, item.quantity - 1)}
            aria-label="Disminuir cantidad"
            className="px-2.5 py-1.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none"
          >
            −
          </button>
          <span className="px-3 py-1.5 min-w-[2rem] text-center text-sm font-medium text-gray-900 dark:text-white">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => updateQuantity(item.id, item.quantity + 1)}
            disabled={atMaxStock}
            aria-label="Aumentar cantidad"
            className="px-2.5 py-1.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 focus:outline-none"
          >
            +
          </button>
        </div>

        <p className="w-20 sm:w-24 text-right font-semibold text-gray-900 dark:text-white shrink-0">
          {formatCurrency(item.price * item.quantity)}
        </p>

        <button
          type="button"
          onClick={() => removeFromCart(item.id)}
          aria-label={`Eliminar ${item.name} del carrito`}
          className="p-2 text-gray-400 hover:text-red-500 focus:outline-none focus:ring-2 focus:ring-red-400 rounded-lg transition-colors shrink-0"
        >
          🗑
        </button>
      </div>

      {atMaxStock && (
        <p className="text-xs text-amber-600 dark:text-amber-400 sm:hidden">
          Alcanzaste el máximo de stock disponible ({item.stock})
        </p>
      )}
    </div>
  );
}

export default CartItem;
