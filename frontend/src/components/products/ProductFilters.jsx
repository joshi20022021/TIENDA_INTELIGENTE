/**
 * Panel de filtros del catalogo. Es un componente controlado: recibe
 * el estado actual de filtros y una funcion onChange que se invoca
 * con el filtro parcial modificado. La pagina que lo usa (CatalogPage)
 * es responsable de fusionar los cambios y disparar la carga de datos.
 */
function ProductFilters({ filters, categories, brands, onChange, onClear }) {
  const handleInput = (field) => (e) => {
    onChange({ [field]: e.target.value });
  };

  const handleCheckbox = (field) => (e) => {
    onChange({ [field]: e.target.checked });
  };

  return (
    <aside className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900 dark:text-white">Filtros</h2>
        <button
          type="button"
          onClick={onClear}
          className="text-sm text-primary-600 dark:text-primary-400 hover:underline focus:outline-none"
        >
          Limpiar filtros
        </button>
      </div>

      {/* Categoria */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          Categoría
        </label>
        <select
          value={filters.category || ''}
          onChange={handleInput('category')}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">Todas</option>
          {categories.map((cat) => (
            <option key={cat.name} value={cat.name}>
              {cat.name} ({cat.count})
            </option>
          ))}
        </select>
      </div>

      {/* Marca */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          Marca
        </label>
        <select
          value={filters.brand || ''}
          onChange={handleInput('brand')}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">Todas</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Rango de precio */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          Precio (Q)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Mín"
            value={filters.minPrice || ''}
            onChange={handleInput('minPrice')}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number"
            min="0"
            placeholder="Máx"
            value={filters.maxPrice || ''}
            onChange={handleInput('maxPrice')}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
          />
        </div>
      </div>

      {/* Calificacion minima */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          Calificación mínima
        </label>
        <select
          value={filters.minRating || ''}
          onChange={handleInput('minRating')}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">Cualquiera</option>
          <option value="4.5">4.5 ⭐ o más</option>
          <option value="4">4 ⭐ o más</option>
          <option value="3">3 ⭐ o más</option>
        </select>
      </div>

      {/* Disponibilidad */}
      <div className="flex items-center gap-2">
        <input
          id="inStock"
          type="checkbox"
          checked={!!filters.inStock}
          onChange={handleCheckbox('inStock')}
          className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
        />
        <label htmlFor="inStock" className="text-sm text-gray-700 dark:text-gray-200">
          Solo productos disponibles
        </label>
      </div>
    </aside>
  );
}

export default ProductFilters;
