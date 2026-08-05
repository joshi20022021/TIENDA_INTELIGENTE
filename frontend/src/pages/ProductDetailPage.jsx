import { useParams, Navigate } from 'react-router-dom';
import { useProductDetail } from '../hooks/useProductDetail';
import ProductDetail from '../components/products/ProductDetail';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

/**
 * Pagina de detalle de producto. Obtiene el id desde la URL y delega
 * la carga de datos a useProductDetail, mostrando los estados de
 * carga, error o el detalle completo del producto.
 */
function ProductDetailPage() {
  const { id } = useParams();
  const { product, isLoading, error, reload } = useProductDetail(id);

  if (isLoading) {
    return <LoadingSpinner label="Cargando producto..." />;
  }

  if (error && error.toLowerCase().includes('no encontrado')) {
    return <Navigate to="/404" replace />;
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <ErrorMessage message={error} onRetry={reload} />
      </div>
    );
  }

  if (!product) {
    return <Navigate to="/404" replace />;
  }

  return <ProductDetail product={product} />;
}

export default ProductDetailPage;
