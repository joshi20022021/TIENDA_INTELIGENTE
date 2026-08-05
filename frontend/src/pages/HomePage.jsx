import { Link } from 'react-router-dom';

/**
 * Pagina de inicio. El contenido completo (productos destacados,
 * categorias, etc.) se implementara en fases posteriores.
 */
function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-2xl mx-auto animate-fade-in">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Encuentra lo que necesitas,{' '}
          <span className="text-primary-600 dark:text-primary-400">
            más rápido
          </span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
          Explora nuestro catálogo o pídele recomendaciones a nuestro
          asistente inteligente según tu necesidad y presupuesto.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/catalogo"
            className="px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
          >
            Ver catálogo
          </Link>
          <Link
            to="/asistente"
            className="px-6 py-3 rounded-xl bg-white text-primary-600 font-medium border border-primary-200 hover:bg-primary-50 dark:bg-gray-800 dark:text-primary-400 dark:border-gray-700 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
          >
            Preguntar al asistente
          </Link>
        </div>
      </div>

      {/* En la Fase 5 se agregaran productos destacados y categorias aqui */}
    </div>
  );
}

export default HomePage;
