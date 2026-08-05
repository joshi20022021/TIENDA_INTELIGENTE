import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

/**
 * Envuelve rutas exclusivas del panel administrativo. Requiere que
 * el usuario este autenticado Y tenga rol ADMIN; de lo contrario
 * redirige a /login (sin sesion) o a / (sesion valida pero sin
 * permisos). Escribir la URL /admin manualmente sin cumplir estas
 * condiciones nunca renderiza el panel.
 */
function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner label="Verificando permisos..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default AdminRoute;
