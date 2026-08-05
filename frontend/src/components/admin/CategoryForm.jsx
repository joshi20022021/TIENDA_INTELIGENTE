import { useState } from 'react';

const EMPTY_CATEGORY = { name: '', description: '', image: '', active: true };

/**
 * Formulario de categoria, usado tanto para crear como para editar
 * (mediante un modal en AdminCategoriesPage).
 */
function CategoryForm({ initialValues, onSubmit, onCancel, isSubmitting }) {
  const [values, setValues] = useState({ ...EMPTY_CATEGORY, ...initialValues });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!values.name || values.name.trim().length === 0) {
      nextErrors.name = 'El nombre es obligatorio.';
    } else if (values.name.length > 60) {
      nextErrors.name = 'El nombre no debe superar 60 caracteres.';
    }

    if (values.image && !/^https?:\/\/.+/i.test(values.image.trim())) {
      nextErrors.image = 'La imagen debe ser una URL válida (http o https).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: values.name.trim(),
      description: values.description.trim(),
      image: values.image.trim(),
      active: Boolean(values.active),
    });
  };

  const inputClasses = (field) =>
    `w-full px-3 py-2 rounded-lg border bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors ${
      errors[field] ? 'border-red-300 dark:border-red-700' : 'border-gray-200 dark:border-gray-700'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          Nombre *
        </label>
        <input
          type="text"
          maxLength={60}
          value={values.name}
          onChange={handleChange('name')}
          className={inputClasses('name')}
        />
        {errors.name && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.name}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          Descripción
        </label>
        <textarea
          rows={3}
          maxLength={500}
          value={values.description}
          onChange={handleChange('description')}
          className={inputClasses('description')}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
          URL de imagen
        </label>
        <input
          type="text"
          value={values.image}
          onChange={handleChange('image')}
          placeholder="https://..."
          className={inputClasses('image')}
        />
        {errors.image && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.image}</p>}
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <input
          type="checkbox"
          checked={values.active}
          onChange={handleChange('active')}
          className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
        />
        Categoría activa
      </label>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300"
        >
          {isSubmitting ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}

export default CategoryForm;
