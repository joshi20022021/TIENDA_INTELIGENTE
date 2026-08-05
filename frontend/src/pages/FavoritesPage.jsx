import { Link } from 'react-router-dom';
import { useFavoritesContext } from '../context/FavoritesContext';
import ProductCard from '../components/products/ProductCard';
import EmptyState from '../components/common/EmptyState';

/**
 * Pagina de productos favoritos, guardados en LocalStorage a traves
 * de FavoritesContext.
 */
function FavoritesPage() {
  const { favorites } = useFavoritesContext();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Mis favoritos
      </h1>

      {favorites.length === 0 ? (
        <EmptyState
          icon="♡"
          title="Aún no tienes favoritos"
          description="Marca productos con el corazón para guardarlos aquí."
          action={
            <Link
              to="/catalogo"
              className="px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
            >
              Ir al catálogo
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {favorites.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default FavoritesPage;
