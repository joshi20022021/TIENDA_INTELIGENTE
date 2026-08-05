import { useEffect, useMemo, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import { useNotification } from '../../components/common/Notification';
import AdminTable from '../../components/admin/AdminTable';
import StatusBadge from '../../components/admin/StatusBadge';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import CategoryForm from '../../components/admin/CategoryForm';
import {
  fetchAdminCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from '../../services/categoryService';

/**
 * Administracion de categorias: tabla con nombre, descripcion,
 * cantidad de productos asociados y estado. Permite crear, editar,
 * activar/desactivar, eliminar (si no tiene productos) y buscar.
 */
function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [formTarget, setFormTarget] = useState(null); // null = cerrado, {} = crear, {...} = editar
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { notify } = useNotification();

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchAdminCategories();
      setCategories(response.data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las categorías.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredCategories = useMemo(() => {
    if (!debouncedSearch.trim()) return categories;
    const term = debouncedSearch.toLowerCase();
    return categories.filter((c) => c.name.toLowerCase().includes(term));
  }, [categories, debouncedSearch]);

  const handleToggleStatus = async (category) => {
    setActionLoading(true);
    try {
      await updateCategoryStatus(category.id, !category.active);
      notify(
        `"${category.name}" fue ${category.active ? 'desactivada' : 'activada'} correctamente.`,
        'success'
      );
      load();
    } catch (err) {
      notify(err.message || 'No se pudo actualizar el estado.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveForm = async (payload) => {
    setActionLoading(true);
    try {
      if (formTarget?.id) {
        await updateCategory(formTarget.id, payload);
        notify(`"${payload.name}" fue actualizada correctamente.`, 'success');
      } else {
        await createCategory(payload);
        notify(`"${payload.name}" fue creada correctamente.`, 'success');
      }
      setFormTarget(null);
      load();
    } catch (err) {
      const message = Array.isArray(err.details) ? err.details.join(' ') : err.message;
      notify(message || 'No se pudo guardar la categoría.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setActionLoading(true);
    try {
      await deleteCategory(confirmTarget.id);
      notify(`"${confirmTarget.name}" fue eliminada correctamente.`, 'success');
      setConfirmTarget(null);
      load();
    } catch (err) {
      notify(err.message || 'No se pudo eliminar la categoría.', 'error');
      setConfirmTarget(null);
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'image',
      label: 'Imagen',
      render: (row) =>
        row.image ? (
          <img src={row.image} alt={row.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100 dark:bg-gray-700" />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400">
            🗂️
          </div>
        ),
    },
    {
      key: 'name',
      label: 'Nombre',
      render: (row) => <span className="font-medium text-gray-900 dark:text-white">{row.name}</span>,
    },
    {
      key: 'description',
      label: 'Descripción',
      className: 'max-w-[280px]',
      render: (row) => (
        <span className="text-gray-500 dark:text-gray-400 line-clamp-2">{row.description || '—'}</span>
      ),
    },
    {
      key: 'productCount',
      label: 'Productos',
      render: (row) => <span className="font-medium text-gray-900 dark:text-white">{row.productCount}</span>,
    },
    {
      key: 'active',
      label: 'Estado',
      render: (row) =>
        row.active ? (
          <StatusBadge label="Activa" variant="active" />
        ) : (
          <StatusBadge label="Inactiva" variant="inactive" />
        ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <button
            type="button"
            title="Editar"
            onClick={() => setFormTarget(row)}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            ✏️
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
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Categorías</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {categories.length} categoría{categories.length === 1 ? '' : 's'} en total
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormTarget({})}
          className="px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          + Agregar categoría
        </button>
      </div>

      <input
        type="search"
        placeholder="Buscar categoría..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full sm:w-80 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
      />

      <AdminTable
        columns={columns}
        rows={filteredCategories}
        isLoading={isLoading}
        error={error}
        onRetry={load}
        emptyMessage="No hay categorías que coincidan con la búsqueda."
      />

      {/* Modal de crear/editar */}
      {formTarget !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {formTarget.id ? 'Editar categoría' : 'Nueva categoría'}
            </h3>
            <CategoryForm
              initialValues={formTarget}
              onSubmit={handleSaveForm}
              onCancel={() => setFormTarget(null)}
              isSubmitting={actionLoading}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        title="Eliminar categoría"
        description={`¿Seguro que deseas eliminar "${confirmTarget?.name}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="danger"
        isLoading={actionLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}

export default AdminCategoriesPage;
