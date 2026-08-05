import api from './api';

/**
 * Obtiene productos aplicando filtros opcionales.
 * filters puede incluir: category, subcategory, brand, minPrice,
 * maxPrice, sort, inStock, minRating.
 */
export async function fetchProducts(filters = {}) {
  const params = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params[key] = value;
    }
  });

  const { data } = await api.get('/products', { params });
  return data;
}

/**
 * Obtiene el detalle de un producto por id.
 */
export async function fetchProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return data;
}

/**
 * Obtiene productos de una categoria especifica.
 */
export async function fetchProductsByCategory(category) {
  const { data } = await api.get(`/products/category/${encodeURIComponent(category)}`);
  return data;
}

/**
 * Busca productos por texto libre.
 */
export async function searchProducts(query) {
  const { data } = await api.get('/products/search', { params: { q: query } });
  return data;
}

/**
 * Obtiene la lista de categorias disponibles con su conteo de productos.
 */
export async function fetchCategories() {
  const { data } = await api.get('/categories');
  return data;
}

/**
 * Obtiene productos complementarios sugeridos a partir de un
 * conjunto de ids de productos (por ejemplo, los que estan en el
 * carrito). Reutiliza la misma logica del agente de recomendaciones.
 */
export async function fetchComplementaryProducts(productIds) {
  if (!productIds || productIds.length === 0) {
    return { data: [] };
  }
  const { data } = await api.get('/products/complementary', {
    params: { ids: productIds.join(',') },
  });
  return data;
}
