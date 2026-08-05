const variants = {
  active: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
  inactive: 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
  danger: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400',
  info: 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
};

/**
 * Badge de estado reutilizable en tablas del panel administrativo
 * (productos activos/inactivos, estado de inventario, estado de
 * pedidos, etc.)
 */
function StatusBadge({ label, variant = 'info' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${variants[variant] || variants.info}`}
    >
      {label}
    </span>
  );
}

export default StatusBadge;
