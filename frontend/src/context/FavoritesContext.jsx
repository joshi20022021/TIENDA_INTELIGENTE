import { createContext, useContext, useEffect, useState } from 'react';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';
import { useNotification } from '../components/common/Notification';

const FavoritesContext = createContext(undefined);

/**
 * Proveedor de favoritos. Guarda una copia minima de cada producto
 * marcado como favorito y persiste en LocalStorage.
 */
export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(() =>
    getStorageItem(STORAGE_KEYS.FAVORITES, [])
  );
  const { notify } = useNotification();

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  const isFavorite = (productId) =>
    favorites.some((item) => item.id === productId);

  const toggleFavorite = (product) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === product.id);

      if (exists) {
        notify(`"${product.name}" se quitó de favoritos.`, 'info');
        return prev.filter((item) => item.id !== product.id);
      }

      notify(`"${product.name}" se agregó a favoritos.`, 'success');
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          rating: product.rating,
          stock: product.stock,
          shortDescription: product.shortDescription,
          featured: product.featured,
        },
      ];
    });
  };

  const removeFavorite = (productId) => {
    setFavorites((prev) => prev.filter((item) => item.id !== productId));
  };

  const value = { favorites, isFavorite, toggleFavorite, removeFavorite };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavoritesContext() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error(
      'useFavoritesContext debe usarse dentro de un FavoritesProvider'
    );
  }
  return context;
}
