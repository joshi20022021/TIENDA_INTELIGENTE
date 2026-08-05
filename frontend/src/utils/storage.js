/**
 * Utilidades para persistir datos en LocalStorage de forma segura,
 * con manejo de errores (por ejemplo, JSON invalido o storage lleno).
 */

export function getStorageItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignorar si el storage no esta disponible.
  }
}

export const STORAGE_KEYS = {
  CART: 'tienda-inteligente-cart',
  FAVORITES: 'tienda-inteligente-favorites',
  SEARCH_HISTORY: 'tienda-inteligente-search-history',
  AUTH_TOKEN: 'authToken',
};
