import { useEffect, useState } from 'react';
import { fetchComplementaryProducts } from '../services/productService';

/**
 * Carga productos complementarios sugeridos a partir de una lista de
 * ids de productos (tipicamente los items del carrito). Se usa en
 * CartPage para conectar el agente de recomendaciones con el
 * carrito: "ya tienes X, tal vez te interese Y".
 */
export function useComplementaryProducts(productIds) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const idsKey = [...productIds].sort((a, b) => a - b).join(',');

  useEffect(() => {
    if (productIds.length === 0) {
      setProducts([]);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    fetchComplementaryProducts(productIds)
      .then((response) => {
        if (isMounted) setProducts(response.data);
      })
      .catch(() => {
        if (isMounted) setProducts([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  return { products, isLoading };
}
