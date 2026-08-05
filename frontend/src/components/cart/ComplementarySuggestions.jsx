import ProductCard from '../products/ProductCard';

/**
 * Fila de sugerencias de productos complementarios a lo que ya esta
 * en el carrito (ej. silla + escritorio en el carrito sugiere una
 * lampara de escritorio). Reutiliza la logica de complementarios del
 * agente de recomendaciones (GET /api/products/complementary).
 */
function ComplementarySuggestions({ products, isLoading }) {
  if (isLoading || products.length === 0) return null;

  return (
    <div className="mt-8">
      <h2 className="font-semibold text-gray-900 dark:text-white mb-1">
        También te puede interesar
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Productos que combinan bien con lo que ya tienes en el carrito.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default ComplementarySuggestions;
