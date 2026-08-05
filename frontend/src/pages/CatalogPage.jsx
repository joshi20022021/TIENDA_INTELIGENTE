import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../components/common/SearchBar';
import ProductFilters from '../components/products/ProductFilters';
import ProductSort from '../components/products/ProductSort';
import ProductGrid from '../components/products/ProductGrid';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { useDebounce } from '../hooks/useDebounce';

/**
 * Pagina de catalogo: combina busqueda (con debounce), filtros y
 * ordenamiento, consumiendo unicamente los endpoints del backend.
 * El termino de busqueda inicial puede llegar por query string
 * (?q=...), usado por el buscador global y por el asistente.
 */
function CatalogPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState('');

  const debouncedSearch = useDebounce(searchInput, 400);
  const { categories, brands } = useCategories();

  const { products, isLoading, error, reload } = useProducts({
    searchTerm: debouncedSearch,
    filters,
    sort,
  });

  const handleFilterChange = (partialFilter) => {
    setFilters((prev) => ({ ...prev, ...partialFilter }));
  };

  const handleClearFilters = () => {
    setFilters({});
    setSort('');
  };

  const resultsLabel = useMemo(() => {
    if (isLoading) return '';
    const count = products.length;
    return `${count} producto${count === 1 ? '' : 's'} encontrado${count === 1 ? '' : 's'}`;
  }, [products, isLoading]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Catálogo de productos
        </h1>
        <SearchBar value={searchInput} onChange={setSearchInput} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        <ProductFilters
          filters={filters}
          categories={categories}
          brands={brands}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
        />

        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {resultsLabel}
            </p>
            <ProductSort value={sort} onChange={setSort} />
          </div>

          <ProductGrid
            products={products}
            isLoading={isLoading}
            error={error}
            onRetry={reload}
          />
        </div>
      </div>
    </div>
  );
}

export default CatalogPage;
