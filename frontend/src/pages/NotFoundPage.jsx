import { Link } from 'react-router-dom';

/**
 * Pagina de error 404, mostrada cuando ninguna ruta coincide.
 */
function NotFoundPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center animate-fade-in">
      <p className="text-6xl font-bold text-primary-600 dark:text-primary-400 mb-4">
        404
      </p>
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
        Página no encontrada
      </h1>
      <p className="text-gray-600 dark:text-gray-300 mb-8">
        La página que buscas no existe o fue movida.
      </p>
      <Link
        to="/"
        className="px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors inline-block"
      >
        Volver al inicio
      </Link>
    </div>
  );
}

export default NotFoundPage;
