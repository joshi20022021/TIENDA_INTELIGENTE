import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/currency';
import ProductCard from './ProductCard';
import { useCart } from '../../hooks/useCart';
import { useFavoritesContext } from '../../context/FavoritesContext';

/**
 * Contenido completo del detalle de un producto: galeria/imagen,
 * informacion principal, especificaciones tecnicas, selector de
 * cantidad y productos relacionados. Conectado a CartContext y
 * FavoritesContext.
 */
function ProductDetail({ product }) {
  const [quantity, setQuantity] = useState(1);
  const outOfStock = product.stock <= 0;
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavoritesContext();
  const favorite = isFavorite(product.id);

  const decreaseQty = () => setQuantity((q) => Math.max(1, q - 1));
  const increaseQty = () =>
    setQuantity((q) => Math.min(product.stock, q + 1));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 dark:text-gray-400 mb-6 flex items-center gap-1.5 flex-wrap">
        <Link to="/catalogo" className="hover:text-primary-600 dark:hover:text-primary-400">
          Catálogo
        </Link>
        <span>/</span>
        <Link
          to={`/catalogo?category=${encodeURIComponent(product.category)}`}
          className="hover:text-primary-600 dark:hover:text-primary-400"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-200 line-clamp-1">
          {product.name}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Imagen */}
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {product.featured && (
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-primary-600 text-white text-sm font-medium">
              Destacado
            </span>
          )}
        </div>

        {/* Informacion principal */}
        <div className="animate-fade-in">
          <span className="text-sm font-medium text-primary-600 dark:text-primary-400">
            {product.category} · {product.subcategory}
          </span>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1 text-amber-500">
              <span aria-hidden="true">⭐</span>
              <span className="font-medium">{product.rating}</span>
            </div>
            <span className="text-gray-300 dark:text-gray-600">|</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Marca: {product.brand}
            </span>
          </div>

          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-4">
            {formatCurrency(product.price)}
          </p>

          <p className="text-gray-600 dark:text-gray-300 mt-4 leading-relaxed">
            {product.description}
          </p>

          <div className="mt-3">
            {outOfStock ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400">
                ● Sin stock disponible
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600 dark:text-green-400">
                ● {product.stock} unidades disponibles
              </span>
            )}
          </div>

          {/* Selector de cantidad + acciones */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mt-6">
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shrink-0">
                <button
                  type="button"
                  onClick={decreaseQty}
                  disabled={outOfStock}
                  aria-label="Disminuir cantidad"
                  className="px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 focus:outline-none"
                >
                  −
                </button>
                <span className="px-4 py-2 min-w-[2.5rem] text-center font-medium text-gray-900 dark:text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={increaseQty}
                  disabled={outOfStock}
                  aria-label="Aumentar cantidad"
                  className="px-3 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 focus:outline-none"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                aria-label={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                onClick={() => toggleFavorite(product)}
                className={`sm:hidden w-12 h-12 flex items-center justify-center rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors shrink-0 ${
                  favorite
                    ? 'border-red-200 text-red-500'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-red-500 hover:border-red-200'
                }`}
              >
                {favorite ? '♥' : '♡'}
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, quantity)}
              className="flex-1 px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
            >
              {outOfStock ? 'Producto agotado' : 'Agregar al carrito'}
            </button>

            <button
              type="button"
              aria-label={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              onClick={() => toggleFavorite(product)}
              className={`hidden sm:flex w-12 h-12 items-center justify-center rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors shrink-0 ${
                favorite
                  ? 'border-red-200 text-red-500'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:text-red-500 hover:border-red-200'
              }`}
            >
              {favorite ? '♥' : '♡'}
            </button>
          </div>

          {/* Especificaciones tecnicas */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="mt-8">
              <h2 className="font-semibold text-gray-900 dark:text-white mb-3">
                Especificaciones
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2"
                  >
                    <dt className="text-gray-500 dark:text-gray-400 capitalize">
                      {key}
                    </dt>
                    <dd className="text-gray-900 dark:text-white font-medium">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-xs text-gray-600 dark:text-gray-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Productos relacionados */}
      {product.relatedProductsData && product.relatedProductsData.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-5">
            Productos relacionados
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {product.relatedProductsData.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetail;
