import EmptyState from '../common/EmptyState';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

/**
 * Tabla generica y responsive para el panel administrativo.
 * `columns` es un arreglo de { key, label, render?, className? }.
 * Si `render` no se define, se muestra directamente row[key].
 *
 * En pantallas pequeñas la tabla se desplaza horizontalmente
 * (overflow-x-auto) en vez de romper el layout.
 */
function AdminTable({ columns, rows, keyField = 'id', isLoading, error, onRetry, emptyMessage = 'No hay registros para mostrar.' }) {
  if (isLoading) {
    return <LoadingSpinner label="Cargando datos..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (!rows || rows.length === 0) {
    return <EmptyState icon="📭" title="Sin resultados" description={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-700">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-100 dark:border-gray-700">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`text-left font-semibold text-gray-500 dark:text-gray-400 uppercase text-xs tracking-wide px-4 py-3 whitespace-nowrap ${col.className || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700">
          {rows.map((row) => (
            <tr key={row[keyField]} className="hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3 align-middle ${col.className || ''}`}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminTable;
