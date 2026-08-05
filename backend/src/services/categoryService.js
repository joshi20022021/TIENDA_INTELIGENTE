import { fileURLToPath } from 'url';
import path from 'path';
import { readJsonFile, writeJsonFile, generateNextId } from '../utils/fileDatabase.js';
import * as productService from './productService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CATEGORIES_PATH = path.join(__dirname, '..', 'data', 'categories.json');

let categoriesCache = null;

async function loadCategories() {
  if (categoriesCache) return categoriesCache;
  categoriesCache = await readJsonFile(CATEGORIES_PATH, []);
  return categoriesCache;
}

async function saveCategories(categories) {
  await writeJsonFile(CATEGORIES_PATH, categories);
  categoriesCache = categories;
}

/**
 * Devuelve unicamente las categorias activas, con el conteo de
 * productos activos que tiene cada una. Mantiene la forma
 * {name, count} que ya consume el frontend publico (CatalogPage,
 * panel de filtros, etc.) para no romper nada existente.
 */
export async function getPublicCategories() {
  const categories = await loadCategories();
  const products = await productService.getAllProducts();

  return categories
    .filter((c) => c.active)
    .map((c) => ({
      name: c.name,
      count: products.filter((p) => p.category === c.name).length,
    }));
}

/**
 * Devuelve TODAS las categorias (incluyendo inactivas), con el
 * conteo de productos (sobre TODOS los productos, incluyendo
 * inactivos) para el panel administrativo.
 */
export async function getAdminCategories() {
  const categories = await loadCategories();
  const products = await productService.getAllProductsRaw();

  return categories.map((c) => ({
    ...c,
    productCount: products.filter((p) => p.category === c.name).length,
  }));
}

export async function getCategoryById(id) {
  const categories = await loadCategories();
  const numericId = Number(id);
  return categories.find((c) => c.id === numericId) || null;
}

export async function findCategoryByName(name, excludeId = null) {
  const categories = await loadCategories();
  const normalized = name.trim().toLowerCase();

  return (
    categories.find(
      (c) =>
        c.name.trim().toLowerCase() === normalized &&
        (excludeId === null || c.id !== Number(excludeId))
    ) || null
  );
}

export async function createCategory({ name, description = '', image = '', active = true }) {
  const categories = await loadCategories();

  const newCategory = {
    id: generateNextId(categories),
    name: name.trim(),
    description: description.trim(),
    image: image.trim(),
    active: Boolean(active),
    createdAt: new Date().toISOString(),
  };

  categories.push(newCategory);
  await saveCategories(categories);

  return newCategory;
}

export async function updateCategory(id, changes) {
  const categories = await loadCategories();
  const numericId = Number(id);
  const index = categories.findIndex((c) => c.id === numericId);

  if (index === -1) return null;

  categories[index] = { ...categories[index], ...changes, id: numericId };
  await saveCategories(categories);

  return categories[index];
}

export async function setCategoryStatus(id, active) {
  return updateCategory(id, { active: Boolean(active) });
}

/**
 * Elimina una categoria. Si tiene productos asociados (activos o
 * inactivos), se rechaza la eliminacion fisica y se sugiere
 * desactivarla en su lugar, para no dejar productos con una
 * categoria huerfana.
 */
export async function deleteCategory(id) {
  const categories = await loadCategories();
  const numericId = Number(id);
  const category = categories.find((c) => c.id === numericId);

  if (!category) return { deleted: false, reason: 'NOT_FOUND' };

  const products = await productService.getAllProductsRaw();
  const hasProducts = products.some((p) => p.category === category.name);

  if (hasProducts) {
    return { deleted: false, reason: 'HAS_PRODUCTS', category };
  }

  const filtered = categories.filter((c) => c.id !== numericId);
  await saveCategories(filtered);

  return { deleted: true, category };
}
