/**
 * Indicador de carga reutilizable. `label` permite personalizar el
 * mensaje segun el contexto (catalogo, busqueda, asistente, etc.)
 */
function LoadingSpinner({ label = 'Cargando...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12" role="status">
      <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  );
}

export default LoadingSpinner;
