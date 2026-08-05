import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../components/common/Notification';
import AdminTable from '../../components/admin/AdminTable';
import StatusBadge from '../../components/admin/StatusBadge';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import {
  fetchAdminUsers,
  createAdminUser,
  updateAdminUserStatus,
  updateAdminUserRole,
  deleteAdminUser,
} from '../../services/userService';

/**
 * Administracion de usuarios: tabla con id, nombre, correo, rol,
 * estado y fecha de registro. Permite buscar, crear usuarios
 * (incluyendo otros administradores), cambiar rol/estado y
 * eliminar. La propia cuenta del administrador autenticado nunca
 * muestra las acciones de eliminar/desactivar/quitar su rol (el
 * backend tambien rechaza esas acciones si se intentan igual).
 */
function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { notify } = useNotification();

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchAdminUsers(debouncedSearch);
      setUsers(response.data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const handleToggleStatus = async (targetUser) => {
    setActionLoading(true);
    try {
      await updateAdminUserStatus(targetUser.id, !targetUser.active);
      notify(
        `"${targetUser.name}" fue ${targetUser.active ? 'desactivado' : 'activado'} correctamente.`,
        'success'
      );
      load();
    } catch (err) {
      notify(err.message || 'No se pudo actualizar el estado.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleRole = async (targetUser) => {
    const newRole = targetUser.role === 'ADMIN' ? 'CLIENT' : 'ADMIN';
    setActionLoading(true);
    try {
      await updateAdminUserRole(targetUser.id, newRole);
      notify(`El rol de "${targetUser.name}" ahora es ${newRole}.`, 'success');
      load();
    } catch (err) {
      notify(err.message || 'No se pudo actualizar el rol.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setActionLoading(true);
    try {
      await deleteAdminUser(confirmTarget.id);
      notify(`"${confirmTarget.name}" fue eliminado correctamente.`, 'success');
      setConfirmTarget(null);
      load();
    } catch (err) {
      notify(err.message || 'No se pudo eliminar el usuario.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    {
      key: 'name',
      label: 'Nombre',
      render: (row) => (
        <span className="font-medium text-gray-900 dark:text-white">
          {row.name} {row.id === currentUser?.id && <span className="text-xs text-gray-400">(tú)</span>}
        </span>
      ),
    },
    { key: 'email', label: 'Correo' },
    {
      key: 'role',
      label: 'Rol',
      render: (row) => (
        <StatusBadge label={row.role} variant={row.role === 'ADMIN' ? 'info' : 'inactive'} />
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
      label: 'Registro',
      render: (row) => (row.createdAt ? new Date(row.createdAt).toLocaleDateString('es-GT') : '—'),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => {
        const isSelf = row.id === currentUser?.id;
        return (
          <div className="flex items-center gap-2 whitespace-nowrap">
            <button
              type="button"
              disabled={isSelf}
              title={isSelf ? 'No puedes cambiar tu propio rol' : 'Cambiar rol'}
              onClick={() => handleToggleRole(row)}
              className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {row.role === 'ADMIN' ? 'Quitar admin' : 'Hacer admin'}
            </button>
            <button
              type="button"
              disabled={isSelf}
              title={isSelf ? 'No puedes desactivar tu propia cuenta' : row.active ? 'Desactivar' : 'Activar'}
              onClick={() => handleToggleStatus(row)}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {row.active ? '🚫' : '✅'}
            </button>
            <button
              type="button"
              disabled={isSelf}
              title={isSelf ? 'No puedes eliminar tu propia cuenta' : 'Eliminar'}
              onClick={() => setConfirmTarget(row)}
              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              🗑️
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Usuarios</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {users.length} usuario{users.length === 1 ? '' : 's'} en total
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          + Agregar usuario
        </button>
      </div>

      <input
        type="search"
        placeholder="Buscar por nombre o correo..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full sm:w-80 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
      />

      <AdminTable
        columns={columns}
        rows={users}
        isLoading={isLoading}
        error={error}
        onRetry={load}
        emptyMessage="No hay usuarios que coincidan con la búsqueda."
      />

      {isCreateOpen && (
        <CreateUserModal
          onClose={() => setIsCreateOpen(false)}
          onCreated={() => {
            setIsCreateOpen(false);
            load();
          }}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        title="Eliminar usuario"
        description={`¿Seguro que deseas eliminar a "${confirmTarget?.name}"? Su cuenta quedará desactivada.`}
        confirmLabel="Eliminar"
        variant="danger"
        isLoading={actionLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}

/**
 * Modal simple para crear un usuario nuevo (cliente o administrador).
 */
function CreateUserModal({ onClose, onCreated }) {
  const { notify } = useNotification();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CLIENT');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await createAdminUser({ name, email, password, role });
      notify(`Usuario "${name}" creado correctamente.`, 'success');
      onCreated();
    } catch (err) {
      const message = Array.isArray(err.details) ? err.details.join(' ') : err.message;
      setError(message || 'No se pudo crear el usuario.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Nuevo usuario</h3>

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-3 py-2 rounded-lg mb-3">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Nombre
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Correo electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
              className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Rol
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            >
              <option value="CLIENT">Cliente</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300"
            >
              {isSubmitting ? 'Creando...' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminUsersPage;
