import ProductCard from './ProductCard';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import EmptyState from '../common/EmptyState';

/**
 * Grid responsive de productos. Maneja los tres estados posibles
 * (cargando, error, vacio) de forma centralizada para que las
 * paginas que lo usan (CatalogPage, AssistantPage, etc.) no tengan
 * que repetir esa logica.
 */
function ProductGrid({ products, isLoading, error, onRetry }) {
  if (isLoading) {
    return <LoadingSpinner label="Cargando productos..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (!products || products.length === 0) {
    return (
      <EmptyState
        icon="📦"
        title="No hay productos que coincidan"
        description="Intenta ajustar los filtros o buscar con otras palabras."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export default ProductGrid;
