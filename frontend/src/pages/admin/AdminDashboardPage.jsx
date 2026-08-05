import { Link } from 'react-router-dom';
import { useAdminDashboard } from '../../hooks/useAdminDashboard';
import DashboardCard from '../../components/admin/DashboardCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { formatCurrency } from '../../utils/currency';

const alertStyles = {
  warning: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-900/50 dark:text-amber-300',
  error: 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-900/50 dark:text-red-300',
  info: 'bg-primary-50 border-primary-100 text-primary-700 dark:bg-primary-900/20 dark:border-primary-900/50 dark:text-primary-300',
};

const alertIcons = { warning: '⚠️', error: '⛔', info: 'ℹ️' };

/**
 * Dashboard administrativo: tarjetas de resumen, alertas y listas
 * de productos relevantes. Los datos provienen de
 * GET /api/admin/dashboard (protegido para administradores).
 */
function AdminDashboardPage() {
  const { stats, isLoading, error, reload } = useAdminDashboard();

  if (isLoading) {
    return <LoadingSpinner label="Cargando estadísticas..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={reload} />;
  }

  const { summary, recentProducts, lowestStockProducts, topRatedProducts, alerts } = stats;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
          Dashboard
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          Resumen general de la tienda.
        </p>
      </div>

      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 text-sm px-4 py-3 rounded-xl border ${alertStyles[alert.type] || alertStyles.info}`}
            >
              <span aria-hidden="true">{alertIcons[alert.type] || 'ℹ️'}</span>
              {alert.message}
            </div>
          ))}
        </div>
      )}

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard icon="📦" label="Total de productos" value={summary.totalProducts} color="primary" />
        <DashboardCard icon="✅" label="Productos activos" value={summary.activeProducts} color="green" />
        <DashboardCard icon="⛔" label="Productos sin stock" value={summary.outOfStockProducts} color="red" />
        <DashboardCard icon="⚠️" label="Productos con poco stock" value={summary.lowStockProducts} color="amber" />
        <DashboardCard icon="🗂️" label="Categorías" value={summary.totalCategories} color="gray" />
        <DashboardCard icon="👥" label="Usuarios" value={summary.totalUsers} color="primary" />
        <DashboardCard icon="🧾" label="Pedidos" value={summary.totalOrders} color="gray" />
        <DashboardCard icon="💰" label="Ventas totales" value={formatCurrency(summary.totalSales)} color="green" />
      </div>

      {/* Listas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Productos recientes
          </h3>
          <ul className="space-y-3">
            {recentProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <div className="min-w-0">
                  <p className="text-gray-900 dark:text-white truncate">{p.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{p.category}</p>
                </div>
                <span className="font-medium text-gray-900 dark:text-white shrink-0 ml-2">
                  {formatCurrency(p.price)}
                </span>
              </li>
            ))}
            {recentProducts.length === 0 && (
              <p className="text-sm text-gray-400">No hay productos registrados.</p>
            )}
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Menor stock
          </h3>
          <ul className="space-y-3">
            {lowestStockProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <div className="min-w-0">
                  <p className="text-gray-900 dark:text-white truncate">{p.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{p.category}</p>
                </div>
                <span
                  className={`font-medium shrink-0 ml-2 ${
                    p.stock === 0 ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {p.stock} u.
                </span>
              </li>
            ))}
            {lowestStockProducts.length === 0 && (
              <p className="text-sm text-gray-400">Todos los productos tienen buen stock.</p>
            )}
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Mejor calificados
          </h3>
          <ul className="space-y-3">
            {topRatedProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <div className="min-w-0">
                  <p className="text-gray-900 dark:text-white truncate">{p.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{p.category}</p>
                </div>
                <span className="font-medium text-amber-500 shrink-0 ml-2">⭐ {p.rating}</span>
              </li>
            ))}
            {topRatedProducts.length === 0 && (
              <p className="text-sm text-gray-400">No hay productos calificados.</p>
            )}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/admin/products"
          className="text-sm font-medium px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          Ir a Productos →
        </Link>
        <Link
          to="/admin/inventory"
          className="text-sm font-medium px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          Ir a Inventario →
        </Link>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
