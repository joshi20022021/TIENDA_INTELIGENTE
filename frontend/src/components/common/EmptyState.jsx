/**
 * Estado vacio reutilizable, mostrado cuando una lista no tiene
 * resultados (catalogo, busqueda, favoritos, carrito, etc.)
 */
function EmptyState({
  icon = '🔍',
  title = 'No se encontraron resultados',
  description = 'Intenta con otros filtros o términos de búsqueda.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center animate-fade-in">
      <span className="text-5xl" aria-hidden="true">
        {icon}
      </span>
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
        {title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        {description}
      </p>
      {action}
    </div>
  );
}

export default EmptyState;
