import { Link } from 'react-router-dom';

/**
 * Pie de pagina del sitio con enlaces rapidos e informacion basica.
 */
function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-bold text-primary-600 dark:text-primary-400 mb-2">
              Tienda Inteligente 🛒
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Encuentra el producto ideal con ayuda de nuestro asistente
              inteligente de recomendaciones.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              Navegación
            </h4>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li>
                <Link className="hover:text-primary-600 dark:hover:text-primary-400" to="/catalogo">
                  Catálogo
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary-600 dark:hover:text-primary-400" to="/asistente">
                  Asistente IA
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary-600 dark:hover:text-primary-400" to="/favoritos">
                  Favoritos
                </Link>
              </li>
              <li>
                <Link className="hover:text-primary-600 dark:hover:text-primary-400" to="/carrito">
                  Carrito
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
              Contacto
            </h4>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li>soporte@tiendainteligente.com</li>
              <li>+502 0000-0000</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center text-sm text-gray-400 dark:text-gray-500">
          © {year} Tienda Inteligente. Proyecto educativo.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
