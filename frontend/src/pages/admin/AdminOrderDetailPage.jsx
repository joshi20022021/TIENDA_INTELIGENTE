import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import StatusBadge from '../../components/admin/StatusBadge';
import { useNotification } from '../../components/common/Notification';
import { formatCurrency } from '../../utils/currency';
import { fetchAdminOrderById, updateOrderStatus, cancelOrder } from '../../services/orderService';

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
  BANK_TRANSFER: 'Transferencia bancaria',
  CASH_ON_DELIVERY: 'Pago contra entrega',
};

/**
 * Detalle de un pedido: informacion del cliente, productos
 * comprados, totales, y control para cambiar el estado o cancelar.
 */
function AdminOrderDetailPage() {
  const { id } = useParams();
  const { notify } = useNotification();

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchAdminOrderById(id);
      setOrder(response.data);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el pedido.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setIsUpdating(true);
    try {
      await updateOrderStatus(id, newStatus);
      notify('Estado del pedido actualizado.', 'success');
      load();
    } catch (err) {
      notify(err.message || 'No se pudo actualizar el estado.', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = async () => {
    setIsUpdating(true);
    try {
      await cancelOrder(id);
      notify('Pedido cancelado correctamente.', 'success');
      load();
    } catch (err) {
      notify(err.message || 'No se pudo cancelar el pedido.', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) return <LoadingSpinner label="Cargando pedido..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!order) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link to="/admin/orders" className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400">
          ← Volver a pedidos
        </Link>
        <div className="flex items-center justify-between flex-wrap gap-3 mt-2">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pedido #{order.id}</h2>
          <StatusBadge label={statusLabels[order.status] || order.status} variant={statusVariants[order.status] || 'info'} />
        </div>
      </div>

      {/* Informacion del cliente */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Cliente</h3>
        <p className="text-sm text-gray-700 dark:text-gray-200">{order.customerName}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Pedido realizado el {new Date(order.createdAt).toLocaleString('es-GT')}
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">Pago</h3>
          <StatusBadge
            label={paymentStatusLabels[order.paymentStatus] || order.paymentStatus || 'Pago pendiente'}
            variant={order.paymentStatus === 'PAID' ? 'active' : order.paymentStatus === 'FAILED' ? 'danger' : 'warning'}
          />
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-gray-500 dark:text-gray-400">Metodo</dt>
            <dd className="font-medium text-gray-900 dark:text-white">
              {paymentMethodLabels[order.paymentMethod] || order.payment?.label || 'No registrado'}
            </dd>
          </div>
          {order.payment?.transactionId && (
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Transaccion</dt>
              <dd className="font-medium text-gray-900 dark:text-white">{order.payment.transactionId}</dd>
            </div>
          )}
          {order.payment?.card && (
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Tarjeta</dt>
              <dd className="font-medium text-gray-900 dark:text-white">
                {order.payment.card.brand} terminada en {order.payment.card.last4}
              </dd>
            </div>
          )}
          {order.payment?.bankTransfer && (
            <>
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Banco</dt>
                <dd className="font-medium text-gray-900 dark:text-white">{order.payment.bankTransfer.bankName}</dd>
              </div>
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Referencia</dt>
                <dd className="font-medium text-gray-900 dark:text-white">{order.payment.bankTransfer.reference}</dd>
              </div>
            </>
          )}
        </dl>
      </div>

      {/* Productos */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Productos comprados</h3>
        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center gap-3 py-3">
              <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover bg-gray-100 dark:bg-gray-700" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{item.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {item.quantity} × {formatCurrency(item.price)}
                </p>
              </div>
              <span className="font-semibold text-gray-900 dark:text-white shrink-0">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-1.5 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm">
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>Envío</span>
            <span>{order.shipping > 0 ? formatCurrency(order.shipping) : 'Gratis'}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-800">
            <span className="font-semibold text-gray-900 dark:text-white">Total</span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Cambiar estado */}
      {order.status !== 'CANCELLED' && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Cambiar estado</h3>
          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.filter((s) => s !== 'CANCELLED').map((s) => (
              <button
                key={s}
                type="button"
                disabled={isUpdating || order.status === s}
                onClick={() => handleStatusChange(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:cursor-default ${
                  order.status === s
                    ? 'bg-primary-600 text-white'
                    : 'border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {statusLabels[s]}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={isUpdating}
            onClick={handleCancel}
            className="mt-4 text-sm font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-60"
          >
            Cancelar pedido
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminOrderDetailPage;
