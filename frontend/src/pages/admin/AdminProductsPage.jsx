import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdminProducts } from '../../hooks/useAdminProducts';
import { useCategories } from '../../hooks/useCategories';
import { useDebounce } from '../../hooks/useDebounce';
import { useNotification } from '../../components/common/Notification';
import AdminTable from '../../components/admin/AdminTable';
import StatusBadge from '../../components/admin/StatusBadge';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { formatCurrency } from '../../utils/currency';
import {
  updateAdminProductStatus,
  updateAdminProductStock,
  deleteAdminProduct,
} from '../../services/adminProductService';

const PAGE_SIZE = 10;

/**
 * Administracion de productos: tabla con imagen, id, nombre,
 * categoria, marca, precio, stock, estado y fecha de creacion.
 * Incluye buscador, filtros por categoria/estado, ordenamiento,
 * paginacion y las acciones ver/editar/activar/desactivar/eliminar/
 * actualizar stock.
 */
function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [stockTarget, setStockTarget] = useState(null);
  const [stockValue, setStockValue] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const debouncedSearch = useDebounce(search, 400);
  const { categories } = useCategories();
  const { notify } = useNotification();

  const filters = useMemo(
    () => ({ q: debouncedSearch, category, status, sort }),
    [debouncedSearch, category, status, sort]
  );

  const { products, isLoading, error, reload } = useAdminProducts(filters);

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const paginatedProducts = products.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const resetPageAnd = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const handleToggleStatus = async (product) => {
    setActionLoading(true);
    try {
      await updateAdminProductStatus(product.id, !product.active);
      notify(
        `"${product.name}" fue ${product.active ? 'desactivado' : 'activado'} correctamente.`,
        'success'
      );
      reload();
    } catch (err) {
      notify(err.message || 'No se pudo actualizar el estado.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setActionLoading(true);
    try {
      await deleteAdminProduct(confirmTarget.id);
      notify(`"${confirmTarget.name}" fue eliminado correctamente.`, 'success');
      setConfirmTarget(null);
      reload();
    } catch (err) {
      notify(err.message || 'No se pudo eliminar el producto.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const openStockDialog = (product) => {
    setStockTarget(product);
    setStockValue(String(product.stock));
  };

  const handleSaveStock = async () => {
    if (!stockTarget) return;
    const numericStock = Number(stockValue);

    if (Number.isNaN(numericStock) || numericStock < 0) {
      notify('El stock debe ser un número mayor o igual a 0.', 'error');
      return;
    }

    setActionLoading(true);
    try {
      await updateAdminProductStock(stockTarget.id, numericStock);
      notify(`Stock de "${stockTarget.name}" actualizado a ${numericStock}.`, 'success');
      setStockTarget(null);
      reload();
    } catch (err) {
      notify(err.message || 'No se pudo actualizar el stock.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'image',
      label: 'Imagen',
      render: (row) => (
        <img src={row.image} alt={row.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100 dark:bg-gray-700" />
      ),
    },
    { key: 'id', label: 'ID' },
    {
      key: 'name',
      label: 'Nombre',
      className: 'max-w-[220px]',
      render: (row) => <span className="font-medium text-gray-900 dark:text-white line-clamp-1">{row.name}</span>,
    },
    { key: 'category', label: 'Categoría' },
    { key: 'brand', label: 'Marca' },
    { key: 'price', label: 'Precio', render: (row) => formatCurrency(row.price) },
    {
      key: 'stock',
      label: 'Stock',
      render: (row) => (
        <span className={row.stock === 0 ? 'text-red-600 dark:text-red-400 font-medium' : ''}>{row.stock}</span>
      ),
    },
    {
      key: 'active',
      label: 'Estado',
      render: (row) =>
        row.active ? (
          <StatusBadge label="Activo" variant="active" />
        ) : (
          <StatusBadge label="Inactivo" variant="inactive" />
        ),
    },
    {
      key: 'createdAt',
      label: 'Creado',
      render: (row) => (row.createdAt ? new Date(row.createdAt).toLocaleDateString('es-GT') : '—'),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <Link
            to={`/producto/${row.id}`}
            target="_blank"
            rel="noreferrer"
            title="Ver en la tienda"
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            👁️
          </Link>
          <Link
            to={`/admin/products/${row.id}/edit`}
            title="Editar"
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            ✏️
          </Link>
          <button
            type="button"
            title="Actualizar stock"
            onClick={() => openStockDialog(row)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            📦
          </button>
          <button
            type="button"
            title={row.active ? 'Desactivar' : 'Activar'}
            onClick={() => handleToggleStatus(row)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            {row.active ? '🚫' : '✅'}
          </button>
          <button
            type="button"
            title="Eliminar"
            onClick={() => setConfirmTarget(row)}
            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
          >
            🗑️
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Productos</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {products.length} producto{products.length === 1 ? '' : 's'} en total
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          + Agregar producto
        </Link>
      </div>

      {/* Filtros */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Buscar por nombre o marca..."
          value={search}
          onChange={(e) => resetPageAnd(setSearch)(e.target.value)}
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />

        <select
          value={category}
          onChange={(e) => resetPageAnd(setCategory)(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat.name} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => resetPageAnd(setStatus)(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">Cualquier estado</option>
          <option value="active">Activos</option>
          <option value="inactive">Inactivos</option>
        </select>

        <select
          value={sort}
          onChange={(e) => resetPageAnd(setSort)(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">Ordenar: relevancia</option>
          <option value="price-asc">Precio: menor a mayor</option>
          <option value="price-desc">Precio: mayor a menor</option>
          <option value="rating">Mejor calificados</option>
        </select>
      </div>

      <AdminTable
        columns={columns}
        rows={paginatedProducts}
        isLoading={isLoading}
        error={error}
        onRetry={reload}
        emptyMessage="No hay productos que coincidan con los filtros aplicados."
      />

      {/* Paginacion */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">
            Página {page} de {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              ← Anterior
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}

      {/* Confirmacion de eliminacion */}
      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        title="Eliminar producto"
        description={`¿Seguro que deseas eliminar "${confirmTarget?.name}"? El producto se desactivará y dejará de mostrarse en la tienda.`}
        confirmLabel="Eliminar"
        variant="danger"
        isLoading={actionLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />

      {/* Dialogo de actualizacion de stock */}
      {stockTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 animate-fade-in">
          <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Actualizar stock
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {stockTarget.name}
            </p>
            <input
              type="number"
              min="0"
              value={stockValue}
              onChange={(e) => setStockValue(e.target.value)}
              className="w-full mt-4 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setStockTarget(null)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveStock}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300"
              >
                {actionLoading ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProductsPage;
