import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import ProductForm from '../../components/admin/ProductForm';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useNotification } from '../../components/common/Notification';
import { fetchAdminProductById, updateAdminProduct } from '../../services/adminProductService';

/**
 * Pagina de edicion de producto. Obtiene el producto actual (via el
 * endpoint admin, que incluye inactivos), precarga el formulario y
 * guarda los cambios con PUT /api/admin/products/:id.
 */
function AdminProductEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await fetchAdminProductById(id);
        if (isMounted) setProduct(response.data);
      } catch (err) {
        if (isMounted) setLoadError(err.message || 'No se pudo cargar el producto.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerError('');

    try {
      await updateAdminProduct(id, payload);
      notify(`"${payload.name}" fue actualizado correctamente.`, 'success');
      navigate('/admin/products');
    } catch (err) {
      const message = Array.isArray(err.details) ? err.details.join(' ') : err.message;
      setServerError(message || 'No se pudo actualizar el producto.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Cargando producto..." />;
  }

  if (loadError) {
    return <ErrorMessage message={loadError} />;
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
        <Link to="/admin/products" className="hover:text-primary-600 dark:hover:text-primary-400">
          Productos
        </Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-200">Editar</span>
      </div>

      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Editar producto
      </h2>

      {serverError && (
        <div
          role="alert"
          className="mb-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm border border-red-100 dark:border-red-900/50"
        >
          {serverError}
        </div>
      )}

      <ProductForm
        initialValues={product}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}

export default AdminProductEditPage;
