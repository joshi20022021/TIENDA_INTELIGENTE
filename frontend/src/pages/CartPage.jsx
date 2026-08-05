import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useComplementaryProducts } from '../hooks/useComplementaryProducts';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import ComplementarySuggestions from '../components/cart/ComplementarySuggestions';
import EmptyState from '../components/common/EmptyState';

/**
 * Pagina del carrito de compras. Lista los items agregados,
 * permite modificar cantidades, eliminar productos y muestra el
 * resumen de subtotal/total, ademas de sugerencias de productos
 * complementarios generadas a partir de lo que ya esta en el carrito.
 */
function CartPage() {
  const { items, subtotal, total, totalItems, clearCart } = useCart();
  const productIds = items.map((item) => item.id);
  const { products: complementary, isLoading: isLoadingComplementary } =
    useComplementaryProducts(productIds);

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
          Carrito de compras
        </h1>
        <EmptyState
          icon="🛍️"
          title="Tu carrito está vacío"
          description="Explora el catálogo y agrega productos que te interesen."
          action={
            <Link
              to="/catalogo"
              className="px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
            >
              Ir al catálogo
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Carrito de compras
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <CartSummary
          subtotal={subtotal}
          total={total}
          totalItems={totalItems}
          onClearCart={clearCart}
        />
      </div>

      <ComplementarySuggestions products={complementary} isLoading={isLoadingComplementary} />
    </div>
  );
}

export default CartPage;
