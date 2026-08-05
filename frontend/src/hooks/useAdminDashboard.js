import { useCallback, useEffect, useState } from 'react';
import { fetchDashboardStats } from '../services/adminDashboardService';

/**
 * Carga las estadisticas del dashboard administrativo desde el
 * backend. Expone isLoading/error para que la pagina pueda mostrar
 * estados de carga y error de forma consistente con el resto de la
 * app (mismo patron que useProducts, useCategories, etc.)
 */
export function useAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchDashboardStats();
      setStats(response.data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las estadísticas.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { stats, isLoading, error, reload: load };
}
