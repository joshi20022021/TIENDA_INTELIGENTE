import { useCallback, useEffect, useState } from 'react';
import { fetchAdminProducts } from '../services/adminProductService';

/**
 * Carga la lista de productos del panel administrativo aplicando
 * filtros del servidor (q, category, status, sort, etc). La
 * paginacion se maneja en el cliente sobre el resultado ya
 * filtrado, ya que el catalogo es pequeño (decenas de productos).
 */
export function useAdminProducts(filters) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchAdminProducts(filters);
      setProducts(response.data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los productos.');
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    load();
  }, [load]);

  return { products, isLoading, error, reload: load };
}
