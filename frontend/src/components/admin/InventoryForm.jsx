import { useState } from 'react';

const MOVEMENT_TYPES = [
  { value: 'ENTRADA', label: 'Entrada (agregar stock)' },
  { value: 'SALIDA', label: 'Salida (restar stock)' },
  { value: 'AJUSTE', label: 'Ajuste (fijar stock exacto)' },
];

/**
 * Formulario para registrar un movimiento de inventario sobre un
 * producto especifico. Usado dentro de un modal en
 * AdminInventoryPage.
 */
function InventoryForm({ product, onSubmit, onCancel, isSubmitting }) {
  const [type, setType] = useState('ENTRADA');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericQuantity = Number(quantity);

    if (quantity === '' || Number.isNaN(numericQuantity) || numericQuantity < 0) {
      setError('La cantidad debe ser un número mayor o igual a 0.');
      return;
    }

    if (type === 'SALIDA' && numericQuantity > product.stock) {
      setError(`No puedes retirar ${numericQuantity} unidades: el stock actual es ${product.stock}.`);
      return;
    }

    setError('');
    onSubmit({ productId: product.productId, type, quantity: numericQuantity, reason });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Producto: <span className="font-medium text-gray-900 dark:text-white">{product.productName}</span>
        <br />
        Stock actual: <span className="font-medium text-gray-900 dark:text-white">{product.stock}</span>
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          Tipo de movimiento
        </label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          {MOVEMENT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          {type === 'AJUSTE' ? 'Nuevo stock exacto' : 'Cantidad'}
        </label>
        <input
          type="number"
          min="0"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          Motivo
        </label>
        <input
          type="text"
          maxLength={300}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Ej. Compra a proveedor, venta, conteo físico..."
          className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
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
          {isSubmitting ? 'Guardando...' : 'Registrar movimiento'}
        </button>
      </div>
    </form>
  );
}

export default InventoryForm;
