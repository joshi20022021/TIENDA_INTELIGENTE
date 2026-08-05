import { useCallback, useEffect, useState } from 'react';
import { fetchProducts, searchProducts } from '../services/productService';
import { applyClientFilters, applyClientSort } from '../utils/productFilters';

/**
 * Hook que centraliza la carga de productos del catalogo,
 * combinando busqueda por texto (endpoint /search) y filtros
 * estructurados (category, price, brand, etc. via /products).
 *
 * Cuando hay un termino de busqueda activo, se usa /products/search
 * y los filtros/orden restantes se aplican en el cliente, ya que el
 * endpoint de busqueda del backend no admite esos parametros.
 */
export function useProducts({ searchTerm = '', filters = {}, sort = '' } = {}) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (searchTerm && searchTerm.trim().length > 0) {
        const response = await searchProducts(searchTerm.trim());
        let results = response.data;
        results = applyClientFilters(results, filters);
        results = applyClientSort(results, sort);
        setProducts(results);
      } else {
        const response = await fetchProducts({ ...filters, sort });
        setProducts(response.data);
      }
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los productos.');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, JSON.stringify(filters), sort]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return { products, isLoading, error, reload: loadProducts };
}
