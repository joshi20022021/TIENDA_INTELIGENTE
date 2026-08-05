import axios from 'axios';
import { STORAGE_KEYS } from '../utils/storage';

/**
 * Instancia central de Axios para comunicarse con el backend.
 * Toda la app debe usar esta instancia (directamente o a traves de
 * los servicios especificos) en vez de crear clientes HTTP nuevos.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Interceptor de solicitud: agrega automaticamente el token de
 * autenticacion (si existe) a todas las peticiones, para que los
 * servicios individuales no tengan que preocuparse por el header
 * Authorization.
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/**
 * Interceptor de respuesta: normaliza los errores para que los
 * componentes siempre reciban un objeto { message, statusCode }.
 * Si el backend responde 401 (token invalido, expirado o ausente),
 * se elimina el token almacenado; AuthContext detecta la ausencia
 * de token en su siguiente verificacion y cierra la sesion en la UI.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const statusCode = error.response?.status || 0;
    const message =
      error.response?.data?.error?.message ||
      error.message ||
      'Ocurrió un error inesperado. Intenta de nuevo.';
    const details = error.response?.data?.error?.details;

    if (statusCode === 401) {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    }

    return Promise.reject({ message, statusCode, details });
  }
);

export default api;
