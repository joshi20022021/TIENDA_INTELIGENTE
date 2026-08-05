import { useEffect, useState } from 'react';
import AdminTable from '../../components/admin/AdminTable';
import StatusBadge from '../../components/admin/StatusBadge';
import { fetchAuditLog } from '../../services/auditService';

const ACTION_OPTIONS = [
  'LOGIN',
  'CREATE_PRODUCT',
  'UPDATE_PRODUCT',
  'UPDATE_PRODUCT_STATUS',
  'DELETE_PRODUCT',
  'UPDATE_STOCK',
  'CREATE_CATEGORY',
  'UPDATE_CATEGORY',
  'UPDATE_CATEGORY_STATUS',
  'DELETE_CATEGORY',
  'UPDATE_ORDER_STATUS',
  'CREATE_USER',
  'UPDATE_USER',
  'UPDATE_USER_ROLE',
  'DISABLE_USER',
  'UPDATE_SETTINGS',
];

const actionVariants = {
  LOGIN: 'info',
  CREATE_PRODUCT: 'active',
  UPDATE_PRODUCT: 'info',
  UPDATE_PRODUCT_STATUS: 'warning',
  DELETE_PRODUCT: 'danger',
  UPDATE_STOCK: 'warning',
  CREATE_CATEGORY: 'active',
  UPDATE_CATEGORY: 'info',
  UPDATE_CATEGORY_STATUS: 'warning',
  DELETE_CATEGORY: 'danger',
  UPDATE_ORDER_STATUS: 'info',
  CREATE_USER: 'active',
  UPDATE_USER: 'info',
  UPDATE_USER_ROLE: 'warning',
  DISABLE_USER: 'danger',
  UPDATE_SETTINGS: 'info',
};

/**
 * Registro de auditoria: historial de acciones administrativas
 * (quien, que, sobre que entidad y cuando). Solo accesible para
 * administradores (la ruta ya esta protegida por AdminRoute).
 */
function AdminAuditPage() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionFilter, setActionFilter] = useState('');
  const [adminIdFilter, setAdminIdFilter] = useState('');

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchAuditLog({ action: actionFilter, adminId: adminIdFilter });
      setLogs(response.data);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el registro de auditoría.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      load();
    }, 0);

    return () => window.clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionFilter, adminIdFilter]);

  const columns = [
    {
      key: 'createdAt',
      label: 'Fecha',
      render: (row) => new Date(row.createdAt).toLocaleString('es-GT'),
    },
    { key: 'adminEmail', label: 'Administrador' },
    {
      key: 'action',
      label: 'Acción',
      render: (row) => <StatusBadge label={row.action} variant={actionVariants[row.action] || 'info'} />,
    },
    { key: 'entity', label: 'Entidad' },
    { key: 'entityId', label: 'ID' },
    { key: 'description', label: 'Descripción' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Auditoría</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Historial de acciones administrativas realizadas en la tienda.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="w-full sm:w-64 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">Todas las acciones</option>
          {ACTION_OPTIONS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="1"
          value={adminIdFilter}
          onChange={(e) => setAdminIdFilter(e.target.value)}
          placeholder="Filtrar por ID de admin"
          className="w-full sm:w-56 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
      </div>

      <AdminTable
        columns={columns}
        rows={logs}
        isLoading={isLoading}
        error={error}
        onRetry={load}
        emptyMessage="No hay acciones registradas todavía."
      />
    </div>
  );
}

export default AdminAuditPage;
