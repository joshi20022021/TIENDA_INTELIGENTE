import { useEffect, useState } from 'react';
import { fetchCategories, fetchProducts } from '../services/productService';

/**
 * Carga las categorias (desde /api/categories) y la lista de marcas
 * unicas (derivada de /api/products) para alimentar el panel de
 * filtros. Se ejecuta una sola vez, ya que estos datos no cambian
 * con la interaccion del usuario en el catalogo.
 */
export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function loadMetadata() {
      try {
        const [categoriesRes, productsRes] = await Promise.all([
          fetchCategories(),
          fetchProducts(),
        ]);

        if (!isMounted) return;

        setCategories(categoriesRes.data);

        const uniqueBrands = Array.from(
          new Set(productsRes.data.map((p) => p.brand))
        ).sort();
        setBrands(uniqueBrands);
      } catch {
        // Si falla, los filtros simplemente quedan sin opciones;
        // el catalogo principal seguira funcionando.
      }
    }

    loadMetadata();
    return () => {
      isMounted = false;
    };
  }, []);

  return { categories, brands };
}
