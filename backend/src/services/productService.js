import { fileURLToPath } from 'url';
import path from 'path';
import { readJsonFile, writeJsonFile, generateNextId } from '../utils/fileDatabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRODUCTS_PATH = path.join(__dirname, '..', 'data', 'products.json');

/**
 * Cache en memoria de los productos. Al usar un archivo JSON como fuente
 * de datos, cargamos una sola vez y reutilizamos el arreglo en memoria.
 *
 * Esta capa de servicio es la que se debera adaptar cuando se migre a una
 * base de datos real (PostgreSQL o MongoDB): las funciones publicas
 * (getAllProducts, getProductById, etc.) mantendrian la misma firma,
 * pero internamente harian consultas a la base de datos en vez de leer
 * el JSON.
 */
let productsCache = null;

async function loadProducts() {
  if (productsCache) return productsCache;
  productsCache = await readJsonFile(PRODUCTS_PATH, []);
  return productsCache;
}

/**
 * Persiste el arreglo completo de productos en products.json y
 * actualiza el cache en memoria. Toda operacion de escritura
 * (crear, actualizar, cambiar estado/stock, eliminar) debe pasar
 * por aqui para mantener el cache sincronizado con el archivo.
 */
async function saveProducts(products) {
  await writeJsonFile(PRODUCTS_PATH, products);
  productsCache = products;
}

/**
 * Devuelve unicamente los productos activos (active: true).
 * Los productos inactivos nunca deben mostrarse al usuario final.
 */
export async function getAllProducts() {
  const products = await loadProducts();
  return products.filter((p) => p.active);
}

/**
 * Devuelve TODOS los productos, incluyendo los inactivos. Uso
 * exclusivo del panel administrativo (dashboard, listado de
 * productos, etc.), donde el administrador si debe poder ver y
 * gestionar productos desactivados. Nunca usar en endpoints
 * publicos de la tienda.
 */
export async function getAllProductsRaw() {
  return loadProducts();
}

/**
 * Busca un producto por su id. Devuelve null si no existe o esta inactivo.
 */
export async function getProductById(id) {
  const products = await getAllProducts();
  const numericId = Number(id);
  return products.find((p) => p.id === numericId) || null;
}

/**
 * Devuelve los productos que pertenecen a una categoria especifica
 * (comparacion insensible a mayusculas/minusculas).
 */
export async function getProductsByCategory(category) {
  const products = await getAllProducts();
  return products.filter(
    (p) => p.category.toLowerCase() === category.toLowerCase()
  );
}

/**
 * Busca productos por texto en nombre, descripcion corta, descripcion
 * completa y etiquetas (tags).
 */
export async function searchProducts(query) {
  const products = await getAllProducts();
  if (!query) return products;

  const term = query.toLowerCase().trim();
  return products.filter((p) => {
    return (
      p.name.toLowerCase().includes(term) ||
      p.shortDescription.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      p.subcategory.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      p.tags.some((tag) => tag.toLowerCase().includes(term))
    );
  });
}

/**
 * Aplica un conjunto de filtros opcionales a un arreglo de productos.
 * filters puede incluir: category, subcategory, brand, minPrice,
 * maxPrice, inStock, minRating.
 */
export function applyFilters(products, filters = {}) {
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

  if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
    result = result.filter((p) => p.price >= filters.minPrice);
  }

  if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
    result = result.filter((p) => p.price <= filters.maxPrice);
  }

  if (filters.inStock === true) {
    result = result.filter((p) => p.stock > 0);
  }

  if (filters.minRating !== undefined && !Number.isNaN(filters.minRating)) {
    result = result.filter((p) => p.rating >= filters.minRating);
  }

  return result;
}

/**
 * Ordena un arreglo de productos segun la clave indicada.
 * Claves soportadas: price-asc, price-desc, rating, relevance (no-op,
 * se asume que ya viene ordenado por relevancia previamente).
 */
export function sortProducts(products, sort) {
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

/**
 * Devuelve la lista de categorias unicas junto con la cantidad de
 * productos activos que contiene cada una.
 */
export async function getAllCategories() {
  const products = await getAllProducts();
  const categoriesMap = new Map();

  for (const product of products) {
    const current = categoriesMap.get(product.category) || 0;
    categoriesMap.set(product.category, current + 1);
  }

  return Array.from(categoriesMap.entries()).map(([name, count]) => ({
    name,
    count,
  }));
}

/**
 * Devuelve los productos relacionados a un producto dado, a partir de
 * su arreglo relatedProducts. Excluye productos inactivos o sin stock.
 */
export async function getRelatedProducts(productId) {
  const product = await getProductById(productId);
  if (!product) return [];

  const products = await getAllProducts();
  return products.filter(
    (p) => product.relatedProducts.includes(p.id) && p.stock > 0
  );
}

/**
 * Busca un producto por nombre (comparacion exacta, insensible a
 * mayusculas/minusculas y a espacios extremos). Uso administrativo,
 * para validar nombres duplicados antes de crear/editar productos.
 */
export async function findProductByName(name, excludeId = null) {
  const products = await getAllProductsRaw();
  const normalized = name.trim().toLowerCase();

  return (
    products.find(
      (p) =>
        p.name.trim().toLowerCase() === normalized &&
        (excludeId === null || p.id !== Number(excludeId))
    ) || null
  );
}

/**
 * Crea un nuevo producto administrativo. Espera un objeto ya
 * validado por el controlador (ver adminProductController.js).
 * Aplica valores por defecto razonables para los campos opcionales.
 */
export async function createProduct(productData) {
  const products = await getAllProductsRaw();

  const newProduct = {
    id: generateNextId(products),
    name: productData.name.trim(),
    description: productData.description.trim(),
    shortDescription: productData.shortDescription?.trim() || '',
    price: productData.price,
    category: productData.category.trim(),
    subcategory: productData.subcategory?.trim() || '',
    brand: productData.brand?.trim() || '',
    image: productData.image.trim(),
    stock: productData.stock,
    rating: productData.rating ?? 0,
    tags: Array.isArray(productData.tags) ? productData.tags : [],
    specifications:
      productData.specifications && typeof productData.specifications === 'object'
        ? productData.specifications
        : {},
    relatedProducts: Array.isArray(productData.relatedProducts) ? productData.relatedProducts : [],
    complementaryCategories: Array.isArray(productData.complementaryCategories)
      ? productData.complementaryCategories
      : [],
    featured: Boolean(productData.featured),
    active: productData.active !== undefined ? Boolean(productData.active) : true,
    createdAt: new Date().toISOString(),
  };

  products.push(newProduct);
  await saveProducts(products);

  return newProduct;
}

/**
 * Actualiza un producto existente con los campos provistos (merge
 * parcial). Devuelve el producto actualizado o null si no existe.
 */
export async function updateProduct(id, changes) {
  const products = await getAllProductsRaw();
  const numericId = Number(id);
  const index = products.findIndex((p) => p.id === numericId);

  if (index === -1) return null;

  const updated = { ...products[index], ...changes, id: numericId };
  products[index] = updated;
  await saveProducts(products);

  return updated;
}

/**
 * Cambia el estado activo/inactivo de un producto (activar o
 * desactivar). Devuelve el producto actualizado o null si no existe.
 */
export async function setProductStatus(id, active) {
  return updateProduct(id, { active: Boolean(active) });
}

/**
 * Actualiza unicamente el stock de un producto. Devuelve el
 * producto actualizado o null si no existe.
 */
export async function setProductStock(id, stock) {
  return updateProduct(id, { stock: Number(stock) });
}

/**
 * Elimina un producto de forma logica (active: false), en vez de
 * borrarlo permanentemente del archivo. Esto preserva el historial
 * y evita romper referencias (relatedProducts, carritos guardados
 * en LocalStorage de otros usuarios, etc.)
 */
export async function deleteProductLogical(id) {
  return updateProduct(id, { active: false });
}
