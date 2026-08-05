import { useEffect, useState } from 'react';
import { useNotification } from '../../components/common/Notification';
import StatusBadge from '../../components/admin/StatusBadge';
import { fetchStoreSettings, updateStoreSettings } from '../../services/settingsService';

const defaultForm = {
  storeName: '',
  tagline: '',
  supportEmail: '',
  supportPhone: '',
  address: '',
  currency: 'GTQ',
  taxRate: 0,
  shippingCost: 0,
  freeShippingThreshold: 0,
  lowStockThreshold: 0,
  orderPrefix: 'TI',
  allowGuestCheckout: true,
  maintenanceMode: false,
  featuredProductsEnabled: true,
  recommendationsEnabled: true,
};

function TextInput({ label, name, value, onChange, type = 'text', min, max, required = false }) {
  return (
    <label className="space-y-1.5">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        min={min}
        max={max}
        required={required}
        onChange={onChange}
        className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
      />
    </label>
  );
}

function Toggle({ label, description, name, checked, onChange }) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
      <span>
        <span className="block text-sm font-medium text-gray-900 dark:text-white">{label}</span>
        <span className="block text-sm text-gray-500 dark:text-gray-400">{description}</span>
      </span>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="mt-1 h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
      />
    </label>
  );
}

function AdminSettingsPage() {
  const [form, setForm] = useState(defaultForm);
  const [metadata, setMetadata] = useState({ updatedAt: null, updatedBy: null });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const { notify } = useNotification();

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchStoreSettings();
      setForm({ ...defaultForm, ...response.data });
      setMetadata({
        updatedAt: response.data.updatedAt,
        updatedBy: response.data.updatedBy,
      });
    } catch (err) {
      setError(err.message || 'No se pudo cargar la configuracion.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      load();
    }, 0);

    return () => window.clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validate = () => {
    const errors = [];
    if (!form.storeName.trim()) errors.push('El nombre de la tienda es obligatorio.');
    if (!form.supportEmail.trim()) errors.push('El correo de soporte es obligatorio.');
    if (Number(form.taxRate) < 0 || Number(form.taxRate) > 100) {
      errors.push('El impuesto debe estar entre 0 y 100.');
    }
    if (Number(form.shippingCost) < 0 || Number(form.freeShippingThreshold) < 0 || Number(form.lowStockThreshold) < 0) {
      errors.push('Los valores numericos no pueden ser negativos.');
    }
    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validate();

    if (errors.length > 0) {
      notify(errors.join(' '), 'error');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...form,
        taxRate: Number(form.taxRate),
        shippingCost: Number(form.shippingCost),
        freeShippingThreshold: Number(form.freeShippingThreshold),
        lowStockThreshold: Number(form.lowStockThreshold),
      };
      const response = await updateStoreSettings(payload);
      setForm({ ...defaultForm, ...response.data });
      setMetadata({
        updatedAt: response.data.updatedAt,
        updatedBy: response.data.updatedBy,
      });
      notify('Configuracion guardada correctamente.', 'success');
    } catch (err) {
      const message = Array.isArray(err.details) ? err.details.join(' ') : err.message;
      notify(message || 'No se pudo guardar la configuracion.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 rounded bg-gray-200 animate-pulse dark:bg-gray-700" />
        <div className="h-72 rounded-lg bg-gray-100 animate-pulse dark:bg-gray-800" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
        <p className="text-sm font-medium">{error}</p>
        <button type="button" onClick={load} className="mt-3 text-sm font-semibold underline">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Configuracion</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Datos generales y reglas operativas de la tienda.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge
            label={form.maintenanceMode ? 'Mantenimiento activo' : 'Tienda activa'}
            variant={form.maintenanceMode ? 'warning' : 'active'}
          />
          <button
            type="submit"
            disabled={isSaving}
            className="px-4 py-2.5 rounded-lg bg-primary-600 text-sm font-medium text-white hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>

      <section className="space-y-4">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Informacion general</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <TextInput label="Nombre de la tienda" name="storeName" value={form.storeName} onChange={handleChange} required />
          <TextInput label="Eslogan" name="tagline" value={form.tagline} onChange={handleChange} />
          <TextInput label="Correo de soporte" name="supportEmail" type="email" value={form.supportEmail} onChange={handleChange} required />
          <TextInput label="Telefono de soporte" name="supportPhone" value={form.supportPhone} onChange={handleChange} />
        </div>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Direccion</span>
          <textarea
            name="address"
            rows="3"
            value={form.address}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
          />
        </label>
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Ventas y operacion</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-1.5">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Moneda</span>
            <select
              name="currency"
              value={form.currency}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
            >
              <option value="GTQ">GTQ</option>
              <option value="USD">USD</option>
              <option value="MXN">MXN</option>
              <option value="EUR">EUR</option>
            </select>
          </label>
          <TextInput label="Impuesto (%)" name="taxRate" type="number" min="0" max="100" value={form.taxRate} onChange={handleChange} />
          <TextInput label="Costo de envio" name="shippingCost" type="number" min="0" value={form.shippingCost} onChange={handleChange} />
          <TextInput label="Envio gratis desde" name="freeShippingThreshold" type="number" min="0" value={form.freeShippingThreshold} onChange={handleChange} />
          <TextInput label="Umbral de poco stock" name="lowStockThreshold" type="number" min="0" value={form.lowStockThreshold} onChange={handleChange} />
          <TextInput label="Prefijo de pedidos" name="orderPrefix" value={form.orderPrefix} onChange={handleChange} />
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Funciones</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <Toggle
            label="Checkout como invitado"
            description="Permite comprar sin cuenta de cliente."
            name="allowGuestCheckout"
            checked={form.allowGuestCheckout}
            onChange={handleChange}
          />
          <Toggle
            label="Modo mantenimiento"
            description="Marca la tienda como temporalmente no disponible."
            name="maintenanceMode"
            checked={form.maintenanceMode}
            onChange={handleChange}
          />
          <Toggle
            label="Productos destacados"
            description="Muestra productos destacados en areas publicas."
            name="featuredProductsEnabled"
            checked={form.featuredProductsEnabled}
            onChange={handleChange}
          />
          <Toggle
            label="Recomendaciones"
            description="Activa el asistente y las sugerencias inteligentes."
            name="recommendationsEnabled"
            checked={form.recommendationsEnabled}
            onChange={handleChange}
          />
        </div>
      </section>

      {metadata.updatedAt && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Ultima actualizacion: {new Date(metadata.updatedAt).toLocaleString('es-GT')}
          {metadata.updatedBy ? ` por admin #${metadata.updatedBy}` : ''}
        </p>
      )}
    </form>
  );
}

export default AdminSettingsPage;
