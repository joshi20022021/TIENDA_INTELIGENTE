import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ProductForm from '../../components/admin/ProductForm';
import { useNotification } from '../../components/common/Notification';
import { createAdminProduct } from '../../services/adminProductService';

/**
 * Pagina de creacion de producto. Reutiliza ProductForm y, si el
 * backend responde con exito, notifica y regresa al listado.
 */
function AdminProductCreatePage() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerError('');

    try {
      await createAdminProduct(payload);
      notify(`"${payload.name}" fue creado correctamente.`, 'success');
      navigate('/admin/products');
    } catch (err) {
      const message = Array.isArray(err.details) ? err.details.join(' ') : err.message;
      setServerError(message || 'No se pudo crear el producto.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
        <Link to="/admin/products" className="hover:text-primary-600 dark:hover:text-primary-400">
          Productos
        </Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-200">Nuevo</span>
      </div>

      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Agregar producto
      </h2>

      {serverError && (
        <div
          role="alert"
          className="mb-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm border border-red-100 dark:border-red-900/50"
        >
          {serverError}
        </div>
      )}

      <ProductForm onSubmit={handleSubmit} isSubmitting={isSubmitting} submitLabel="Crear producto" />
    </div>
  );
}

export default AdminProductCreatePage;
