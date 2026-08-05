import { useCallback, useState } from 'react';
import { getRecommendations } from '../services/recommendationService';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';

const MAX_HISTORY_ITEMS = 10;

function addToSearchHistory(message) {
  const history = getStorageItem(STORAGE_KEYS.SEARCH_HISTORY, []);
  const updated = [message, ...history.filter((item) => item !== message)].slice(
    0,
    MAX_HISTORY_ITEMS
  );
  setStorageItem(STORAGE_KEYS.SEARCH_HISTORY, updated);
  return updated;
}

/**
 * Hook que encapsula la comunicacion con el agente de
 * recomendaciones (POST /api/recommendations) y mantiene el
 * historial de mensajes del chat en memoria, ademas de guardar el
 * historial de busquedas del usuario en LocalStorage.
 */
export function useRecommendations() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const ask = useCallback(async (message) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getRecommendations(message);
      addToSearchHistory(message);
      return response.data;
    } catch (err) {
      const errorMessage =
        err.message || 'No se pudo obtener una recomendación. Intenta de nuevo.';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { ask, isLoading, error };
}

export function getSearchHistory() {
  return getStorageItem(STORAGE_KEYS.SEARCH_HISTORY, []);
}
