import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage';
import { useNotification } from '../components/common/Notification';

const CartContext = createContext(undefined);

/**
 * Proveedor del carrito de compras. Mantiene el estado en memoria y
 * lo sincroniza con LocalStorage en cada cambio. Cada item del
 * carrito guarda una copia minima del producto (id, name, price,
 * image, stock) para no depender de que el backend siga disponible
 * al renderizar el carrito.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(() =>
    getStorageItem(STORAGE_KEYS.CART, [])
  );
  const { notify } = useNotification();

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.CART, items);
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    if (product.stock <= 0) {
      notify('Este producto no tiene stock disponible.', 'error');
      return;
    }

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);

      if (existing) {
        const newQuantity = Math.min(existing.quantity + quantity, product.stock);

        if (newQuantity === existing.quantity) {
          notify('Ya alcanzaste el máximo de stock disponible.', 'error');
          return prev;
        }

        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: newQuantity } : item
        );
      }

      const initialQuantity = Math.min(quantity, product.stock);
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock,
          quantity: initialQuantity,
        },
      ];
    });

    notify(`"${product.name}" se agregó al carrito.`, 'success');
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const clamped = Math.max(1, Math.min(quantity, item.stock));
        return { ...item, quantity: clamped };
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  // Espacio reservado para impuestos/envio futuros; por ahora el
  // total simulado es igual al subtotal.
  const total = subtotal;

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    total,
    totalItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCartContext() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCartContext debe usarse dentro de un CartProvider');
  }
  return context;
}
