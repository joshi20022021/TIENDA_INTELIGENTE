import { useState } from 'react';

const EMPTY_PRODUCT = {
  name: '',
  shortDescription: '',
  description: '',
  price: '',
  category: '',
  subcategory: '',
  brand: '',
  image: '',
  stock: '',
  rating: 0,
  tags: [],
  specifications: {},
  complementaryCategories: [],
  featured: false,
  active: true,
};

/**
 * Convierte los tags/complementaryCategories (arreglos) a texto
 * separado por comas para editarlos como un input simple, y de
 * vuelta a arreglo al enviar el formulario.
 */
function arrayToText(arr) {
  return Array.isArray(arr) ? arr.join(', ') : '';
}

function textToArray(text) {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Convierte el objeto specifications a lineas "clave: valor" para
 * editarlo como texto plano, y de vuelta a objeto al enviar.
 */
function specsToText(specs) {
  if (!specs || typeof specs !== 'object') return '';
  return Object.entries(specs)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n');
}

function textToSpecs(text) {
  const specs = {};
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const [key, ...rest] = line.split(':');
      if (key && rest.length > 0) {
        specs[key.trim()] = rest.join(':').trim();
      }
    });
  return specs;
}

/**
 * Formulario de producto reutilizado por las paginas de creacion y
 * edicion. Valida los campos obligatorios en el cliente antes de
 * enviar (el backend valida de nuevo, ver adminProductController.js).
 */
function ProductForm({ initialValues, onSubmit, isSubmitting, submitLabel = 'Guardar' }) {
  const [values, setValues] = useState(() => ({
    ...EMPTY_PRODUCT,
    ...initialValues,
    tagsText: arrayToText(initialValues?.tags),
    complementaryText: arrayToText(initialValues?.complementaryCategories),
    specsText: specsToText(initialValues?.specifications),
  }));
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!values.name || values.name.trim().length === 0) {
      nextErrors.name = 'El nombre es obligatorio.';
    } else if (values.name.length > 150) {
      nextErrors.name = 'El nombre no debe superar 150 caracteres.';
    }

    if (!values.description || values.description.trim().length === 0) {
      nextErrors.description = 'La descripción completa es obligatoria.';
    }

    const price = Number(values.price);
    if (values.price === '' || Number.isNaN(price) || price <= 0) {
      nextErrors.price = 'El precio debe ser un número mayor que cero.';
    }

    const stock = Number(values.stock);
    if (values.stock === '' || Number.isNaN(stock) || stock < 0) {
      nextErrors.stock = 'El stock debe ser un número mayor o igual a cero.';
    }

    if (!values.category || values.category.trim().length === 0) {
      nextErrors.category = 'La categoría es obligatoria.';
    }

    if (!values.image || !/^https?:\/\/.+/i.test(values.image.trim())) {
      nextErrors.image = 'La imagen debe ser una URL válida (http o https).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      name: values.name.trim(),
      shortDescription: values.shortDescription.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      category: values.category.trim(),
      subcategory: values.subcategory.trim(),
      brand: values.brand.trim(),
      image: values.image.trim(),
      stock: Number(values.stock),
      rating: Number(values.rating) || 0,
      tags: textToArray(values.tagsText),
      specifications: textToSpecs(values.specsText),
      complementaryCategories: textToArray(values.complementaryText),
      featured: Boolean(values.featured),
      active: Boolean(values.active),
    };

    onSubmit(payload);
  };

  const inputClasses = (field) =>
    `w-full px-3 py-2 rounded-lg border bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors ${
      errors[field] ? 'border-red-300 dark:border-red-700' : 'border-gray-200 dark:border-gray-700'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Información general</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Nombre *
            </label>
            <input
              type="text"
              maxLength={150}
              value={values.name}
              onChange={handleChange('name')}
              className={inputClasses('name')}
            />
            {errors.name && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Marca
            </label>
            <input
              type="text"
              maxLength={80}
              value={values.brand}
              onChange={handleChange('brand')}
              className={inputClasses('brand')}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Categoría *
            </label>
            <input
              type="text"
              maxLength={60}
              value={values.category}
              onChange={handleChange('category')}
              className={inputClasses('category')}
            />
            {errors.category && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.category}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Subcategoría
            </label>
            <input
              type="text"
              maxLength={60}
              value={values.subcategory}
              onChange={handleChange('subcategory')}
              className={inputClasses('subcategory')}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
            Descripción corta
          </label>
          <input
            type="text"
            maxLength={200}
            value={values.shortDescription}
            onChange={handleChange('shortDescription')}
            className={inputClasses('shortDescription')}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
            Descripción completa *
          </label>
          <textarea
            rows={4}
            maxLength={2000}
            value={values.description}
            onChange={handleChange('description')}
            className={inputClasses('description')}
          />
          {errors.description && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.description}</p>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Precio e inventario</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Precio (Q) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={values.price}
              onChange={handleChange('price')}
              className={inputClasses('price')}
            />
            {errors.price && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.price}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Stock *
            </label>
            <input
              type="number"
              min="0"
              value={values.stock}
              onChange={handleChange('stock')}
              className={inputClasses('stock')}
            />
            {errors.stock && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.stock}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
              Calificación inicial
            </label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={values.rating}
              onChange={handleChange('rating')}
              className={inputClasses('rating')}
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Imagen y metadatos</h3>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
            URL de imagen *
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

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
            Etiquetas (separadas por coma)
          </label>
          <input
            type="text"
            value={values.tagsText}
            onChange={handleChange('tagsText')}
            placeholder="oficina, portátil, ergonómico"
            className={inputClasses('tagsText')}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
            Categorías complementarias (separadas por coma)
          </label>
          <input
            type="text"
            value={values.complementaryText}
            onChange={handleChange('complementaryText')}
            placeholder="Mouse, Monitores"
            className={inputClasses('complementaryText')}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1.5">
            Especificaciones (una por línea, formato clave: valor)
          </label>
          <textarea
            rows={3}
            value={values.specsText}
            onChange={handleChange('specsText')}
            placeholder={'processor: Intel Core i5\nram: 8 GB'}
            className={inputClasses('specsText')}
          />
        </div>

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={values.featured}
              onChange={handleChange('featured')}
              className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
            />
            Producto destacado
          </label>

          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={values.active}
              onChange={handleChange('active')}
              className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
            />
            Producto activo
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          {isSubmitting ? 'Guardando...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default ProductForm;
