import { NavLink } from 'react-router-dom';

const menuItems = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/products', label: 'Productos', icon: '📦' },
  { to: '/admin/categories', label: 'Categorías', icon: '🗂️' },
  { to: '/admin/inventory', label: 'Inventario', icon: '📋' },
  { to: '/admin/orders', label: 'Pedidos', icon: '🧾' },
  { to: '/admin/users', label: 'Usuarios', icon: '👥' },
  { to: '/admin/audit', label: 'Auditoría', icon: '🕵️' },
  { to: '/admin/settings', label: 'Configuración', icon: '⚙️' },
];

/**
 * Barra lateral del panel administrativo. Fondo oscuro para
 * diferenciarse visualmente de la tienda publica. En pantallas
 * pequeñas se comporta como un drawer controlado por isOpen/onClose
 * (ver AdminLayout).
 */
function AdminSidebar({ isOpen, onClose }) {
  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-600 text-white'
        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
    }`;

  return (
    <>
      {/* Overlay en movil, visible solo cuando el sidebar esta abierto */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-gray-900 text-white flex flex-col shrink-0 transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-gray-800 shrink-0">
          <span className="flex items-center gap-2 font-bold text-lg">
            <span aria-hidden="true">🛒</span>
            Panel Admin
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white focus:outline-none"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClasses}
              onClick={onClose}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-gray-800 shrink-0">
          <NavLink
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <span aria-hidden="true">🏠</span>
            Volver a la tienda
          </NavLink>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
