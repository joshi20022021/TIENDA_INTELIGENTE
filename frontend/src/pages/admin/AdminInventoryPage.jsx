import { useEffect, useState } from 'react';
import AdminTable from '../../components/admin/AdminTable';
import StatusBadge from '../../components/admin/StatusBadge';
import InventoryForm from '../../components/admin/InventoryForm';
import { useNotification } from '../../components/common/Notification';
import { fetchInventory, fetchMovements, createMovement } from '../../services/inventoryService';

const statusVariants = {
  Disponible: 'active',
  'Poco stock': 'warning',
  Agotado: 'danger',
};

/**
 * Administracion de inventario: tabla con stock actual, stock
 * minimo, estado calculado y ultima actualizacion. Permite
 * registrar movimientos (entrada/salida/ajuste) y consultar el
 * historial de movimientos de cada producto.
 */
function AdminInventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [movementTarget, setMovementTarget] = useState(null);
  const [historyTarget, setHistoryTarget] = useState(null);
  const [historyMovements, setHistoryMovements] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { notify } = useNotification();

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchInventory();
      setInventory(response.data);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el inventario.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openHistory = async (product) => {
    setHistoryTarget(product);
    setIsLoadingHistory(true);
    try {
      const response = await fetchMovements(product.productId);
      setHistoryMovements(response.data);
    } catch (err) {
      notify(err.message || 'No se pudo cargar el historial.', 'error');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleRegisterMovement = async (payload) => {
    setIsSubmitting(true);
    try {
      await createMovement(payload);
      notify('Movimiento registrado correctamente.', 'success');
      setMovementTarget(null);
      load();
    } catch (err) {
      notify(err.message || 'No se pudo registrar el movimiento.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'image',
      label: '',
      render: (row) => (
        <img src={row.image} alt={row.productName} className="w-10 h-10 rounded-lg object-cover bg-gray-100 dark:bg-gray-700" />
      ),
    },
    {
      key: 'productName',
      label: 'Producto',
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{row.productName}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.category}</p>
        </div>
      ),
    },
    { key: 'stock', label: 'Stock actual' },
    { key: 'minimumStock', label: 'Stock mínimo' },
    {
      key: 'status',
      label: 'Estado',
      render: (row) => <StatusBadge label={row.status} variant={statusVariants[row.status] || 'info'} />,
    },
    {
      key: 'lastUpdatedAt',
      label: 'Última actualización',
      render: (row) => (row.lastUpdatedAt ? new Date(row.lastUpdatedAt).toLocaleString('es-GT') : '—'),
    },
    {
      key: 'actions',
      label: 'Acciones',
      render: (row) => (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            onClick={() => setMovementTarget(row)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-primary-600 text-white hover:bg-primary-700"
          >
            Modificar stock
          </button>
          <button
            type="button"
            onClick={() => openHistory(row)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Historial
          </button>
        </div>
      ),
    },
  ];

  const movementColumns = [
    {
      key: 'createdAt',
      label: 'Fecha',
      render: (row) => new Date(row.createdAt).toLocaleString('es-GT'),
    },
    {
      key: 'type',
      label: 'Tipo',
      render: (row) => (
        <StatusBadge
          label={row.type}
          variant={row.type === 'ENTRADA' ? 'active' : row.type === 'SALIDA' ? 'danger' : 'info'}
        />
      ),
    },
    { key: 'quantity', label: 'Cantidad' },
    { key: 'reason', label: 'Motivo', render: (row) => row.reason || '—' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Inventario</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {inventory.length} producto{inventory.length === 1 ? '' : 's'} activo{inventory.length === 1 ? '' : 's'}
        </p>
      </div>

      <AdminTable
        columns={columns}
        rows={inventory}
        keyField="productId"
        isLoading={isLoading}
        error={error}
        onRetry={load}
        emptyMessage="No hay productos en el inventario."
      />

      {/* Modal de registrar movimiento */}
      {movementTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Registrar movimiento
            </h3>
            <InventoryForm
              product={movementTarget}
              onSubmit={handleRegisterMovement}
              onCancel={() => setMovementTarget(null)}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      )}

      {/* Modal de historial */}
      {historyTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 animate-fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Historial: {historyTarget.productName}
              </h3>
              <button
                type="button"
                onClick={() => setHistoryTarget(null)}
                aria-label="Cerrar"
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            <AdminTable
              columns={movementColumns}
              rows={historyMovements}
              isLoading={isLoadingHistory}
              emptyMessage="Este producto no tiene movimientos registrados."
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminInventoryPage;
