import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/currency';
import { useCart } from '../../hooks/useCart';

/**
 * Tarjeta compacta usada dentro del chat del asistente para mostrar
 * un producto recomendado junto con la explicacion generada por el
 * agente (si existe) y acciones rapidas: ver producto y agregar al
 * carrito. `highlight` resalta las recomendaciones principales.
 */
function RecommendationCard({ product, highlight = false }) {
  const { addToCart, items } = useCart();
  const outOfStock = product.stock <= 0;
  const inCart = items.some((item) => item.id === product.id);

  return (
    <div
      className={`flex gap-3 rounded-xl border p-3 transition-colors ${
        highlight
          ? 'bg-white dark:bg-gray-800 border-primary-100 dark:border-primary-900/50 shadow-sm'
          : 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800'
      }`}
    >
      <Link to={`/producto/${product.id}`} className="shrink-0">
        <img
          src={product.image}
          alt={product.name}
          className="w-16 h-16 object-cover rounded-lg bg-gray-100 dark:bg-gray-800"
        />
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/producto/${product.id}`}
            className="font-medium text-sm text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 line-clamp-1"
          >
            {product.name}
          </Link>
          {outOfStock ? (
            <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400">
              Sin stock
            </span>
          ) : inCart ? (
            <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
              En carrito
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-sm font-bold text-gray-900 dark:text-white">
            {formatCurrency(product.price)}
          </span>
          {product.rating && (
            <span className="flex items-center gap-0.5 text-xs text-amber-500">
              ⭐ {product.rating}
            </span>
          )}
        </div>

        {product.explanation && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
            {product.explanation}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-2">
          <Link
            to={`/producto/${product.id}`}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors whitespace-nowrap"
          >
            Ver producto
          </Link>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-primary-600 text-white hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700 transition-colors whitespace-nowrap"
          >
            {outOfStock ? 'Agotado' : inCart ? '+ Agregar otro' : '+ Agregar'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default RecommendationCard;
