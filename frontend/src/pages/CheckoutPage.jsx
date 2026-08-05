import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/currency';
import { useNotification } from '../components/common/Notification';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/orderService';

const paymentOptions = [
  { value: 'CARD', label: 'Tarjeta' },
  { value: 'BANK_TRANSFER', label: 'Transferencia' },
  { value: 'CASH_ON_DELIVERY', label: 'Contra entrega' },
];

function CheckoutPage() {
  const { items, subtotal, total, totalItems, clearCart } = useCart();
  const { notify } = useNotification();
  const { isAuthenticated } = useAuth();
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [payment, setPayment] = useState({
    method: 'CARD',
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    bankName: '',
    reference: '',
  });

  const handlePaymentChange = (event) => {
    const { name, value } = event.target;
    setPayment((current) => ({ ...current, [name]: value }));
  };

  const validatePayment = () => {
    if (payment.method === 'CARD') {
      const cardNumber = payment.cardNumber.replace(/\D/g, '');
      const cvv = payment.cvv.replace(/\D/g, '');

      if (!payment.cardholderName.trim()) return 'Ingresa el nombre del titular de la tarjeta.';
      if (cardNumber.length < 12 || cardNumber.length > 19) return 'Ingresa un numero de tarjeta valido.';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(payment.expiry.trim())) {
        return 'Ingresa el vencimiento con formato MM/AA.';
      }
      if (cvv.length < 3 || cvv.length > 4) return 'Ingresa un CVV valido.';
    }

    if (payment.method === 'BANK_TRANSFER') {
      if (!payment.bankName.trim()) return 'Ingresa el banco de la transferencia.';
      if (!payment.reference.trim()) return 'Ingresa la referencia de la transferencia.';
    }

    return '';
  };

  const handleConfirm = async () => {
    if (!isAuthenticated) {
      clearCart();
      setIsConfirmed(true);
      notify('Compra simulada realizada con exito.', 'success');
      return;
    }

    const validationError = validatePayment();
    if (validationError) {
      setOrderError(validationError);
      return;
    }

    setIsSubmitting(true);
    setOrderError('');

    try {
      await createOrder(
        items.map((item) => ({ id: item.id, quantity: item.quantity })),
        payment
      );
      clearCart();
      setIsConfirmed(true);
      notify('Pedido creado con exito.', 'success');
    } catch (err) {
      setOrderError(err.message || 'No se pudo crear el pedido. Intenta de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isConfirmed) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center animate-fade-in">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700 dark:bg-green-900/40 dark:text-green-300">
          OK
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-4">
          Compra confirmada
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          {isAuthenticated
            ? 'Tu pedido fue registrado con la forma de pago seleccionada.'
            : 'Esta es una simulacion: no se realizo ningun cargo real.'}{' '}
          Gracias por comprar en Tienda Inteligente.
        </p>
        <Link
          to="/catalogo"
          className="inline-block mt-6 px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          Seguir comprando
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return <Navigate to="/carrito" replace />;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Confirmacion de compra
      </h1>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Resumen del pedido</h2>

        <ul className="divide-y divide-gray-100 dark:divide-gray-800">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3 text-sm">
              <span className="text-gray-700 dark:text-gray-200">
                {item.name} x {item.quantity}
              </span>
              <span className="font-medium text-gray-900 dark:text-white">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-sm">
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>Productos ({totalItems})</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>Envio</span>
            <span className="text-green-600 dark:text-green-400">Gratis</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-800">
            <span className="font-semibold text-gray-900 dark:text-white">Total</span>
            <span className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(total)}</span>
          </div>
        </div>

        {isAuthenticated && (
          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Forma de pago</h2>

            <div className="grid gap-3 sm:grid-cols-3">
              {paymentOptions.map((option) => (
                <label
                  key={option.value}
                  className={`cursor-pointer rounded-xl border p-3 text-sm font-medium transition-colors ${
                    payment.method === option.value
                      ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900'
                  }`}
                >
                  <input
                    type="radio"
                    name="method"
                    value={option.value}
                    checked={payment.method === option.value}
                    onChange={handlePaymentChange}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>

            {payment.method === 'CARD' && (
              <div className="grid gap-3 mt-4 sm:grid-cols-2">
                <input
                  name="cardholderName"
                  value={payment.cardholderName}
                  onChange={handlePaymentChange}
                  placeholder="Nombre del titular"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                />
                <input
                  name="cardNumber"
                  value={payment.cardNumber}
                  onChange={handlePaymentChange}
                  inputMode="numeric"
                  placeholder="Numero de tarjeta"
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                />
                <input
                  name="expiry"
                  value={payment.expiry}
                  onChange={handlePaymentChange}
                  placeholder="MM/AA"
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                />
                <input
                  name="cvv"
                  value={payment.cvv}
                  onChange={handlePaymentChange}
                  inputMode="numeric"
                  placeholder="CVV"
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                />
                <p className="sm:col-span-2 text-xs text-gray-500 dark:text-gray-400">
                  Pago simulado para entorno local. No se almacena el numero completo ni el CVV.
                </p>
              </div>
            )}

            {payment.method === 'BANK_TRANSFER' && (
              <div className="grid gap-3 mt-4 sm:grid-cols-2">
                <input
                  name="bankName"
                  value={payment.bankName}
                  onChange={handlePaymentChange}
                  placeholder="Banco"
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                />
                <input
                  name="reference"
                  value={payment.reference}
                  onChange={handlePaymentChange}
                  placeholder="Referencia o boleta"
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                />
                <p className="sm:col-span-2 text-xs text-gray-500 dark:text-gray-400">
                  El pedido quedara pendiente de revision hasta validar la transferencia.
                </p>
              </div>
            )}

            {payment.method === 'CASH_ON_DELIVERY' && (
              <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                Pagaras al recibir el pedido. El estado de pago quedara pendiente hasta la entrega.
              </p>
            )}
          </div>
        )}

        {orderError && (
          <div
            role="alert"
            className="mt-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm border border-red-100 dark:border-red-900/50"
          >
            {orderError}
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={isSubmitting}
          className="w-full mt-6 px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          {isSubmitting
            ? 'Procesando pago...'
            : isAuthenticated
              ? 'Pagar y confirmar pedido'
              : 'Confirmar compra simulada'}
        </button>

        {!isAuthenticated && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 text-center">
            <Link to="/login" className="text-primary-600 dark:text-primary-400 hover:underline">
              Inicia sesion
            </Link>{' '}
            para seleccionar forma de pago y registrar tu pedido.
          </p>
        )}
      </div>
    </div>
  );
}

export default CheckoutPage;
