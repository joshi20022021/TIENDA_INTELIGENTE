import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { CartProvider, useCartContext } from './CartContext';
import { NotificationProvider } from '../components/common/Notification';

function makeProduct(overrides = {}) {
  return {
    id: 1,
    name: 'Laptop Dell Inspiron 15',
    price: 6500,
    image: 'https://placehold.co/600x400',
    stock: 3,
    ...overrides,
  };
}

function renderCart() {
  return renderHook(() => useCartContext(), {
    wrapper: ({ children }) => (
      <NotificationProvider>
        <CartProvider>{children}</CartProvider>
      </NotificationProvider>
    ),
  });
}

describe('CartContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('agrega un producto nuevo al carrito', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct(), 1);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(1);
    expect(result.current.totalItems).toBe(1);
  });

  it('suma la cantidad si el producto ya esta en el carrito', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct(), 1);
      result.current.addToCart(makeProduct(), 1);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(2);
  });

  it('no permite agregar un producto sin stock', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct({ stock: 0 }), 1);
    });

    expect(result.current.items).toHaveLength(0);
  });

  it('no permite que la cantidad supere el stock disponible al agregar', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct({ stock: 2 }), 5);
    });

    expect(result.current.items[0].quantity).toBe(2);
  });

  it('no permite que updateQuantity supere el stock disponible', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct({ stock: 3 }), 1);
    });

    act(() => {
      result.current.updateQuantity(1, 10);
    });

    expect(result.current.items[0].quantity).toBe(3);
  });

  it('no permite que updateQuantity baje de 1', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct(), 1);
    });

    act(() => {
      result.current.updateQuantity(1, 0);
    });

    expect(result.current.items[0].quantity).toBe(1);
  });

  it('elimina un producto del carrito', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct(), 1);
    });

    act(() => {
      result.current.removeFromCart(1);
    });

    expect(result.current.items).toHaveLength(0);
  });

  it('calcula correctamente el subtotal y el total', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct({ id: 1, price: 100 }), 2);
      result.current.addToCart(makeProduct({ id: 2, price: 50, stock: 5 }), 3);
    });

    expect(result.current.subtotal).toBe(350);
    expect(result.current.total).toBe(350);
  });

  it('vacia el carrito con clearCart', () => {
    const { result } = renderCart();

    act(() => {
      result.current.addToCart(makeProduct(), 1);
    });

    act(() => {
      result.current.clearCart();
    });

    expect(result.current.items).toHaveLength(0);
  });
});
