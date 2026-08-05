import { useCallback, useEffect, useState } from 'react';
import { fetchProductById } from '../services/productService';

/**
 * Carga el detalle de un producto (incluye relatedProductsData que
 * el backend ya resuelve) a partir de su id.
 */
export function useProductDetail(id) {
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProduct = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchProductById(id);
      setProduct(response.data);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el producto.');
      setProduct(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  return { product, isLoading, error, reload: loadProduct };
}
