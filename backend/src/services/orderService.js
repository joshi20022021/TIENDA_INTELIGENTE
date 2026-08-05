import { fileURLToPath } from 'url';
import path from 'path';
import { readJsonFile, writeJsonFile, generateNextId } from '../utils/fileDatabase.js';
import * as productService from './productService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ORDERS_PATH = path.join(__dirname, '..', 'data', 'orders.json');

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export const PAYMENT_METHODS = ['CARD', 'BANK_TRANSFER', 'CASH_ON_DELIVERY'];
export const PAYMENT_STATUSES = ['PENDING', 'PAID', 'REQUIRES_REVIEW', 'FAILED'];

const SHIPPING_COST = 0; // Envio gratis, igual que en el checkout publico actual.

async function loadOrders() {
  return readJsonFile(ORDERS_PATH, []);
}

async function saveOrders(orders) {
  await writeJsonFile(ORDERS_PATH, orders);
}

function detectCardBrand(cardNumber) {
  if (/^4/.test(cardNumber)) return 'Visa';
  if (/^5[1-5]/.test(cardNumber)) return 'Mastercard';
  if (/^3[47]/.test(cardNumber)) return 'American Express';
  return 'Tarjeta';
}

function normalizePayment(payment = {}) {
  const method = payment.method;

  if (!PAYMENT_METHODS.includes(method)) {
    const error = new Error(`El metodo de pago debe ser uno de: ${PAYMENT_METHODS.join(', ')}.`);
    error.statusCode = 422;
    throw error;
  }

  if (method === 'CARD') {
    const cardNumber = String(payment.cardNumber || '').replace(/\D/g, '');
    const cvv = String(payment.cvv || '').replace(/\D/g, '');
    const expiry = String(payment.expiry || '').trim();
    const cardholderName = String(payment.cardholderName || '').trim();

    if (!cardholderName || cardholderName.length > 100) {
      const error = new Error('El nombre del titular de la tarjeta es obligatorio.');
      error.statusCode = 422;
      throw error;
    }

    if (cardNumber.length < 12 || cardNumber.length > 19) {
      const error = new Error('El numero de tarjeta no es valido.');
      error.statusCode = 422;
      throw error;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      const error = new Error('La fecha de vencimiento debe tener formato MM/AA.');
      error.statusCode = 422;
      throw error;
    }

    if (cvv.length < 3 || cvv.length > 4) {
      const error = new Error('El CVV no es valido.');
      error.statusCode = 422;
      throw error;
    }

    return {
      method,
      label: 'Tarjeta de credito/debito',
      status: 'PAID',
      card: {
        brand: detectCardBrand(cardNumber),
        last4: cardNumber.slice(-4),
        cardholderName,
      },
      transactionId: `CARD-${Date.now()}`,
      paidAt: new Date().toISOString(),
    };
  }

  if (method === 'BANK_TRANSFER') {
    const bankName = String(payment.bankName || '').trim();
    const reference = String(payment.reference || '').trim();

    if (!bankName || bankName.length > 80) {
      const error = new Error('El banco de la transferencia es obligatorio.');
      error.statusCode = 422;
      throw error;
    }

    if (!reference || reference.length > 80) {
      const error = new Error('La referencia de transferencia es obligatoria.');
      error.statusCode = 422;
      throw error;
    }

    return {
      method,
      label: 'Transferencia bancaria',
      status: 'REQUIRES_REVIEW',
      bankTransfer: { bankName, reference },
      submittedAt: new Date().toISOString(),
    };
  }

  return {
    method,
    label: 'Pago contra entrega',
    status: 'PENDING',
    instructions: 'El cliente pagara al recibir el pedido.',
  };
}

/**
 * Crea un pedido a partir de los items del carrito del cliente.
 * Valida que cada producto exista y tenga stock suficiente, calcula
 * subtotal/total, y descuenta el stock de cada producto (igual que
 * una venta real).
 */
export async function createOrder({ customerId, customerName, items, payment }) {
  if (!Array.isArray(items) || items.length === 0) {
    const error = new Error('El pedido debe contener al menos un producto.');
    error.statusCode = 422;
    throw error;
  }

  const paymentInfo = normalizePayment(payment);
  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = await productService.getProductById(item.id);

    if (!product) {
      const error = new Error(`El producto con id ${item.id} ya no está disponible.`);
      error.statusCode = 422;
      throw error;
    }

    const quantity = Number(item.quantity) || 1;

    if (quantity > product.stock) {
      const error = new Error(
        `No hay suficiente stock de "${product.name}" (disponible: ${product.stock}, solicitado: ${quantity}).`
      );
      error.statusCode = 422;
      throw error;
    }

    orderItems.push({
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity,
    });

    subtotal += product.price * quantity;

    await productService.setProductStock(product.id, product.stock - quantity);
  }

  const orders = await loadOrders();
  const order = {
    id: generateNextId(orders),
    customerId,
    customerName,
    items: orderItems,
    subtotal,
    shipping: SHIPPING_COST,
    total: subtotal + SHIPPING_COST,
    status: 'PENDING',
    paymentStatus: paymentInfo.status,
    paymentMethod: paymentInfo.method,
    payment: paymentInfo,
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  await saveOrders(orders);

  return order;
}

/**
 * Devuelve los pedidos de un cliente especifico, mas reciente primero.
 */
export async function getOrdersByCustomer(customerId) {
  const orders = await loadOrders();
  return orders
    .filter((o) => o.customerId === Number(customerId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Lista todos los pedidos para el panel administrativo, con filtros
 * opcionales por estado y busqueda por id o nombre de cliente.
 */
export async function getAllOrders({ status, q } = {}) {
  let orders = await loadOrders();

  if (status) {
    orders = orders.filter((o) => o.status === status);
  }

  if (q) {
    const term = q.toLowerCase().trim();
    orders = orders.filter(
      (o) => String(o.id).includes(term) || o.customerName.toLowerCase().includes(term)
    );
  }

  return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getOrderById(id) {
  const orders = await loadOrders();
  return orders.find((o) => o.id === Number(id)) || null;
}

/**
 * Cambia el estado de un pedido. Si el nuevo estado es CANCELLED y
 * el pedido no estaba cancelado previamente, se restituye el stock
 * de cada producto (la cancelacion revierte la venta).
 */
export async function updateOrderStatus(id, newStatus) {
  const orders = await loadOrders();
  const numericId = Number(id);
  const index = orders.findIndex((o) => o.id === numericId);

  if (index === -1) return null;

  const order = orders[index];
  const wasCancelled = order.status === 'CANCELLED';

  if (newStatus === 'CANCELLED' && !wasCancelled) {
    for (const item of order.items) {
      const product = await productService.getProductById(item.productId);
      if (product) {
        await productService.setProductStock(item.productId, product.stock + item.quantity);
      }
    }
  }

  order.status = newStatus;
  orders[index] = order;
  await saveOrders(orders);

  return order;
}

/**
 * Calcula estadisticas basicas de pedidos para el dashboard
 * administrativo: total de pedidos, pendientes, ventas totales
 * (suma de totales de pedidos no cancelados) y los ultimos pedidos.
 */
export async function getOrderStats() {
  const orders = await loadOrders();
  const activeOrders = orders.filter((o) => o.status !== 'CANCELLED');

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map((o) => ({
      id: o.id,
      customerName: o.customerName,
      total: o.total,
      status: o.status,
      createdAt: o.createdAt,
    }));

  return {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'PENDING').length,
    totalSales: activeOrders.reduce((sum, o) => sum + o.total, 0),
    recentOrders,
  };
}
