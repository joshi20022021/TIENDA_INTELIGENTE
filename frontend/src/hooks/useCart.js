import { useCartContext } from '../context/CartContext';

/**
 * Hook publico para interactuar con el carrito desde cualquier
 * componente. Es una capa fina sobre CartContext para mantener la
 * convencion de hooks del proyecto (useProducts, useCart, etc.)
 */
export function useCart() {
  return useCartContext();
}
