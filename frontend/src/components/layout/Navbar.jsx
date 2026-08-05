import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Inicio' },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/asistente', label: 'Asistente IA' },
  { to: '/favoritos', label: 'Favoritos' },
];

/**
 * Barra de navegación principal. Muestra enlaces a las secciones
 * clave, el contador del carrito, el switch de modo oscuro y un
 * menu hamburguesa responsive para pantallas pequeñas.
 *
 * El contador de carrito se conectara al CartContext en la Fase 7.
 */
function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { totalItems: cartCount } = useCart();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate('/');
  };

  const linkClasses = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200'
        : 'text-gray-600 hover:bg-gray-100 hover:text-primary-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-primary-400'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <NavLink
            to="/"
            className="flex items-center gap-1.5 sm:gap-2 text-base sm:text-xl font-bold text-primary-600 dark:text-primary-400 shrink-0 truncate"
          >
            <span aria-hidden="true">🛒</span>
            <span className="truncate">Tienda Inteligente</span>
          </NavLink>

          {/* Enlaces de escritorio */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClasses}>
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            <NavLink
              to="/carrito"
              aria-label="Ver carrito de compras"
              className="relative p-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
            >
              🛍️
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-primary-600 rounded-full">
                  {cartCount}
                </span>
              )}
            </NavLink>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    className="text-sm font-medium px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors"
                  >
                    Panel admin
                  </NavLink>
                )}
                <span className="text-sm text-gray-600 dark:text-gray-300 hidden lg:inline">
                  {user?.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-medium px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-red-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-red-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <NavLink
                to="/login"
                className="text-sm font-medium px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              >
                Iniciar sesión
              </NavLink>
            )}
          </div>

          {/* Botón de menú móvil */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Menú móvil */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 animate-slide-up">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={linkClasses}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}
              <NavLink
                to="/carrito"
                className={linkClasses}
                onClick={() => setIsMenuOpen(false)}
              >
                Carrito {cartCount > 0 && `(${cartCount})`}
              </NavLink>

              {isAuthenticated ? (
                <>
                  {isAdmin && (
                    <NavLink
                      to="/admin"
                      className={linkClasses}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Panel admin
                    </NavLink>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-left text-gray-600 hover:bg-gray-100 hover:text-red-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-red-400"
                  >
                    Cerrar sesión ({user?.name})
                  </button>
                </>
              ) : (
                <NavLink
                  to="/login"
                  className={linkClasses}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Iniciar sesión
                </NavLink>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                className="mt-2 px-3 py-2 rounded-lg text-sm font-medium text-left text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                {isDark ? '☀️ Modo claro' : '🌙 Modo oscuro'}
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
