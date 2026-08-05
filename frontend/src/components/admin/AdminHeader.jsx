import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Encabezado del panel administrativo. Muestra el nombre del
 * administrador autenticado y el boton de cerrar sesion. El boton
 * de menu hamburguesa solo es visible en pantallas pequeñas y
 * controla la apertura del AdminSidebar (drawer).
 */
function AdminHeader({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 h-16 px-4 sm:px-6 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Abrir menú"
          className="lg:hidden p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          ☰
        </button>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white hidden sm:block">
          Administración
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-gray-900 dark:text-white leading-tight">
            {user?.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
            {user?.email}
          </p>
        </div>

        <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 flex items-center justify-center font-semibold text-sm shrink-0">
          {user?.name?.charAt(0).toUpperCase() || 'A'}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="text-sm font-medium px-3 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-red-600 dark:hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors whitespace-nowrap"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}

export default AdminHeader;
