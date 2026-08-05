/**
 * Aplica filtros en el cliente sobre un arreglo de productos.
 * Se usa unicamente cuando los productos provienen del endpoint de
 * busqueda (/api/products/search), que no admite filtros adicionales
 * en el backend. Para el resto de casos, los filtros se aplican en
 * el servidor a traves de query params (ver productService.js).
 */
export function applyClientFilters(products, filters = {}) {
  let result = [...products];

  if (filters.category) {
    result = result.filter(
      (p) => p.category.toLowerCase() === filters.category.toLowerCase()
    );
  }

  if (filters.subcategory) {
    result = result.filter(
      (p) => p.subcategory.toLowerCase() === filters.subcategory.toLowerCase()
    );
  }

  if (filters.brand) {
    result = result.filter(
      (p) => p.brand.toLowerCase() === filters.brand.toLowerCase()
    );
  }

  if (filters.minPrice) {
    result = result.filter((p) => p.price >= Number(filters.minPrice));
  }

  if (filters.maxPrice) {
    result = result.filter((p) => p.price <= Number(filters.maxPrice));
  }

  if (filters.inStock) {
    result = result.filter((p) => p.stock > 0);
  }

  if (filters.minRating) {
    result = result.filter((p) => p.rating >= Number(filters.minRating));
  }

  return result;
}

/**
 * Ordena un arreglo de productos en el cliente. Mismo comportamiento
 * que el ordenamiento del backend, usado para mantener consistencia
 * cuando se filtra sobre resultados de busqueda.
 */
export function applyClientSort(products, sort) {
  const result = [...products];

  switch (sort) {
    case 'price-asc':
      return result.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return result.sort((a, b) => b.price - a.price);
    case 'rating':
      return result.sort((a, b) => b.rating - a.rating);
    default:
      return result;
  }
}
