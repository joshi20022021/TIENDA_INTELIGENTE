import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/currency';
import { useCart } from '../../hooks/useCart';
import { useFavoritesContext } from '../../context/FavoritesContext';

/**
 * Tarjeta de producto usada en el catalogo, busqueda y resultados
 * del asistente. Conectada a CartContext y FavoritesContext.
 */
function ProductCard({ product }) {
  const outOfStock = product.stock <= 0;
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavoritesContext();
  const favorite = isFavorite(product.id);

  return (
    <div className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col">
      <Link to={`/producto/${product.id}`} className="block relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-700">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.featured && (
          <span className="absolute top-2 left-2 px-2 py-1 rounded-full bg-primary-600 text-white text-xs font-medium">
            Destacado
          </span>
        )}
        {outOfStock && (
          <span className="absolute top-2 right-2 px-2 py-1 rounded-full bg-red-600 text-white text-xs font-medium">
            Sin stock
          </span>
        )}
        <button
          type="button"
          aria-label={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(product);
          }}
          className={`absolute bottom-2 right-2 w-9 h-9 flex items-center justify-center rounded-full bg-white/90 dark:bg-gray-900/90 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors ${
            favorite ? 'text-red-500' : 'text-gray-600 dark:text-gray-200 hover:text-red-500'
          }`}
        >
          {favorite ? '♥' : '♡'}
        </button>
      </Link>

      <div className="flex flex-col flex-1 p-4">
        <span className="text-xs font-medium text-primary-600 dark:text-primary-400 mb-1">
          {product.category}
        </span>
        <Link to={`/producto/${product.id}`}>
          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1 flex-1">
          {product.shortDescription}
        </p>

        <div className="flex items-center gap-1 mt-2 text-sm text-amber-500">
          <span aria-hidden="true">⭐</span>
          <span className="font-medium">{product.rating}</span>
        </div>

        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {formatCurrency(product.price)}
          </span>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
            className="px-3 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
          >
            {outOfStock ? 'Agotado' : 'Agregar'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
