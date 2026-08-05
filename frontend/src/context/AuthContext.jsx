import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';
import { STORAGE_KEYS } from '../utils/storage';

const AuthContext = createContext(undefined);

/**
 * Proveedor de autenticacion. Mantiene el usuario actual, el token
 * y banderas derivadas (isAuthenticated, isAdmin), y se encarga de
 * validar el token contra el backend al cargar la aplicacion para
 * que la sesion persista al recargar la pagina.
 *
 * `loading` permanece en true mientras se valida el token guardado,
 * de forma que las rutas protegidas puedan esperar ese resultado en
 * vez de redirigir a /login por un instante antes de confirmar la
 * sesion (evita el "parpadeo" de contenido protegido).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN));
  const [loading, setLoading] = useState(true);

  /**
   * Consulta /api/auth/profile con el token actual. Si el token es
   * invalido o expiro, el interceptor de api.js ya lo elimina de
   * localStorage; aqui solo reflejamos ese estado limpiando el
   * usuario en memoria.
   */
  const loadProfile = useCallback(async () => {
    const storedToken = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

    if (!storedToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    try {
      const { user: profileUser } = await authService.fetchProfile();
      setUser(profileUser);
      setToken(storedToken);
    } catch {
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  /**
   * Inicia sesion con correo y contraseña. Devuelve el usuario
   * autenticado para que la pagina de login decida a donde
   * redirigir segun el rol.
   */
  const login = useCallback(async (email, password) => {
    const { token: newToken, user: newUser } = await authService.login(email, password);
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, newToken);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  /**
   * Cierra la sesion: notifica al backend (best-effort) y siempre
   * limpia el estado local y el token almacenado.
   */
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Si la notificacion falla (por ejemplo, el token ya expiro),
      // la sesion se cierra localmente de todas formas.
    } finally {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      setToken(null);
      setUser(null);
    }
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === 'ADMIN',
    loading,
    login,
    logout,
    loadProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
