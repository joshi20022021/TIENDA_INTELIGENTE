import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';
import { useNotification } from '../../components/common/Notification';
import AdminTable from '../../components/admin/AdminTable';
import StatusBadge from '../../components/admin/StatusBadge';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { formatCurrency } from '../../utils/currency';
import { fetchAdminOrders, cancelOrder } from '../../services/orderService';

const STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const statusLabels = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  PREPARING: 'Preparando',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
};

const statusVariants = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  PREPARING: 'info',
  SHIPPED: 'info',
  DELIVERED: 'active',
  CANCELLED: 'danger',
};

const paymentStatusLabels = {
  PENDING: 'Pago pendiente',
  PAID: 'Pagado',
  REQUIRES_REVIEW: 'Por revisar',
  FAILED: 'Fallido',
};

const paymentMethodLabels = {
  CARD: 'Tarjeta',
  BANK_TRANSFER: 'Transferencia',
  CASH_ON_DELIVERY: 'Contra entrega',
};

/**
 * Administracion de pedidos: tabla con id, cliente, total, estado y
 * fecha. Permite buscar por id/cliente, filtrar por estado, ver
 * detalle y cancelar pedidos.
 */
function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const debouncedSearch = useDebounce(search, 400);
  const { notify } = useNotification();

  const filters = useMemo(() => ({ q: debouncedSearch, status }), [debouncedSearch, status]);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchAdminOrders(filters);
      setOrders(response.data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los pedidos.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filters)]);

  const handleConfirmCancel = async () => {
    if (!confirmTarget) return;
    setActionLoading(true);
    try {
      await cancelOrder(confirmTarget.id);
      notify(`Pedido #${confirmTarget.id} cancelado correctamente.`, 'success');
      setConfirmTarget(null);
      load();
    } catch (err) {
      notify(err.message || 'No se pudo cancelar el pedido.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { key: 'id', label: 'Pedido', render: (row) => `#${row.id}` },
    { key: 'customerName', label: 'Cliente' },
    {
      key: 'items',
      label: 'Productos',
      render: (row) => `${row.items.reduce((sum, i) => sum + i.quantity, 0)} artículo(s)`,
    },
    { key: 'total', label: 'Total', render: (row) => formatCurrency(row.total) },
    {
      key: 'payment',
      label: 'Pago',
      render: (row) => (
        <div className="space-y-1">
          <div className="text-xs font-medium text-gray-700 dark:text-gray-200">
            {paymentMethodLabels[row.paymentMethod] || row.payment?.label || 'Sin metodo'}
          </div>
          <StatusBadge
            label={paymentStatusLabels[row.paymentStatus] || row.paymentStatus || 'Pendiente'}
            variant={row.paymentStatus === 'PAID' ? 'active' : row.paymentStatus === 'FAILED' ? 'danger' : 'warning'}
          />
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Estado',
      render: (row) => <StatusBadge label={statusLabels[row.status] || row.status} variant={statusVariants[row.status] || 'info'} />,
    },
    {
      key: 'createdAt',
      label: 'Fecha',
      render: (row) => new Date(row.createdAt).toLocaleString('es-GT'),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Link
            to={`/admin/orders/${row.id}`}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Ver detalle
          </Link>
          {row.status !== 'CANCELLED' && row.status !== 'DELIVERED' && (
            <button
              type="button"
              onClick={() => setConfirmTarget(row)}
              className="text-xs font-medium px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30"
            >
              Cancelar
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pedidos</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {orders.length} pedido{orders.length === 1 ? '' : 's'} en total
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Buscar por número de pedido o cliente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">Cualquier estado</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {statusLabels[s]}
            </option>
          ))}
        </select>
      </div>

      <AdminTable
        columns={columns}
        rows={orders}
        isLoading={isLoading}
        error={error}
        onRetry={load}
        emptyMessage="No hay pedidos que coincidan con los filtros aplicados."
      />

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        title="Cancelar pedido"
        description={`¿Seguro que deseas cancelar el pedido #${confirmTarget?.id}? El stock de los productos será restituido.`}
        confirmLabel="Cancelar pedido"
        variant="danger"
        isLoading={actionLoading}
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}

export default AdminOrdersPage;
