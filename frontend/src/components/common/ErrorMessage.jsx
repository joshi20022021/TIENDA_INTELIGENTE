/**
 * Mensaje de error reutilizable con boton opcional de reintento.
 */
function ErrorMessage({ message = 'Ocurrió un error inesperado.', onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 py-12 text-center animate-fade-in"
    >
      <span className="text-4xl" aria-hidden="true">
        ⚠️
      </span>
      <p className="text-gray-700 dark:text-gray-300 max-w-md">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
