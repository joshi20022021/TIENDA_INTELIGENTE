import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  orders: [],
  product: null,
  readJsonFile: vi.fn(),
  writeJsonFile: vi.fn(),
  generateNextId: vi.fn(),
  getProductById: vi.fn(),
  setProductStock: vi.fn(),
}));

vi.mock('../utils/fileDatabase.js', () => ({
  readJsonFile: db.readJsonFile,
  writeJsonFile: db.writeJsonFile,
  generateNextId: db.generateNextId,
}));

vi.mock('./productService.js', () => ({
  getProductById: db.getProductById,
  setProductStock: db.setProductStock,
}));

const { createOrder } = await import('./orderService.js');

describe('orderService.createOrder payments', () => {
  beforeEach(() => {
    db.orders = [];
    db.product = {
      id: 1,
      name: 'Laptop',
      image: 'https://example.com/laptop.jpg',
      price: 1000,
      stock: 5,
    };

    db.readJsonFile.mockReset();
    db.writeJsonFile.mockReset();
    db.generateNextId.mockReset();
    db.getProductById.mockReset();
    db.setProductStock.mockReset();

    db.readJsonFile.mockImplementation(async () => db.orders);
    db.writeJsonFile.mockImplementation(async (_path, data) => {
      db.orders = data;
    });
    db.generateNextId.mockReturnValue(1);
    db.getProductById.mockResolvedValue(db.product);
    db.setProductStock.mockImplementation(async (_id, stock) => ({ ...db.product, stock }));
  });

  it('crea pedido pagado con tarjeta sin guardar numero completo ni CVV', async () => {
    const order = await createOrder({
      customerId: 2,
      customerName: 'Cliente',
      items: [{ id: 1, quantity: 2 }],
      payment: {
        method: 'CARD',
        cardholderName: 'Cliente Prueba',
        cardNumber: '4111111111111111',
        expiry: '12/30',
        cvv: '123',
      },
    });

    expect(order.paymentStatus).toBe('PAID');
    expect(order.paymentMethod).toBe('CARD');
    expect(order.payment.card).toEqual({
      brand: 'Visa',
      last4: '1111',
      cardholderName: 'Cliente Prueba',
    });
    expect(JSON.stringify(order.payment)).not.toContain('4111111111111111');
    expect(JSON.stringify(order.payment)).not.toContain('123');
    expect(db.setProductStock).toHaveBeenCalledWith(1, 3);
  });

  it('marca transferencia como pendiente de revision', async () => {
    const order = await createOrder({
      customerId: 2,
      customerName: 'Cliente',
      items: [{ id: 1, quantity: 1 }],
      payment: {
        method: 'BANK_TRANSFER',
        bankName: 'Banco Industrial',
        reference: 'REF-123',
      },
    });

    expect(order.paymentStatus).toBe('REQUIRES_REVIEW');
    expect(order.payment.bankTransfer).toEqual({
      bankName: 'Banco Industrial',
      reference: 'REF-123',
    });
  });
});
