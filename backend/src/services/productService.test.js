import { describe, it, expect } from 'vitest';
import * as productService from './productService.js';

describe('productService.getAllProducts', () => {
  it('devuelve solo productos activos', async () => {
    const products = await productService.getAllProducts();
    expect(products.length).toBeGreaterThan(0);
    expect(products.every((p) => p.active)).toBe(true);
  });
});

describe('productService.searchProducts', () => {
  it('encuentra productos por nombre', async () => {
    const results = await productService.searchProducts('laptop');
    expect(results.length).toBeGreaterThan(0);
    // La busqueda tambien coincide por descripcion, categoria o tags,
    // por lo que se verifica que al menos el nombre de alguno de los
    // resultados contenga el termino buscado.
    expect(results.some((p) => p.name.toLowerCase().includes('laptop'))).toBe(true);
  });

  it('encuentra productos por tag relacionado (YouTube)', async () => {
    const results = await productService.searchProducts('youtube');
    expect(results.length).toBeGreaterThan(0);
  });

  it('devuelve arreglo vacio si no hay coincidencias', async () => {
    const results = await productService.searchProducts('xyznoexiste123');
    expect(results).toEqual([]);
  });
});

describe('productService.applyFilters', () => {
  it('filtra productos por rango de precio', async () => {
    const products = await productService.getAllProducts();
    const filtered = productService.applyFilters(products, { minPrice: 1000, maxPrice: 8000 });

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((p) => p.price >= 1000 && p.price <= 8000)).toBe(true);
  });

  it('filtra productos por categoria', async () => {
    const products = await productService.getAllProducts();
    const filtered = productService.applyFilters(products, { category: 'Computadoras' });

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((p) => p.category === 'Computadoras')).toBe(true);
  });

  it('excluye productos sin stock cuando inStock=true', async () => {
    const products = await productService.getAllProducts();
    const filtered = productService.applyFilters(products, { inStock: true });

    expect(filtered.every((p) => p.stock > 0)).toBe(true);
  });
});

describe('productService.sortProducts', () => {
  it('ordena por precio ascendente', async () => {
    const products = await productService.getAllProducts();
    const sorted = productService.sortProducts(products, 'price-asc');

    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].price).toBeGreaterThanOrEqual(sorted[i - 1].price);
    }
  });

  it('ordena por precio descendente', async () => {
    const products = await productService.getAllProducts();
    const sorted = productService.sortProducts(products, 'price-desc');

    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].price).toBeLessThanOrEqual(sorted[i - 1].price);
    }
  });

  it('ordena por calificacion', async () => {
    const products = await productService.getAllProducts();
    const sorted = productService.sortProducts(products, 'rating');

    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].rating).toBeLessThanOrEqual(sorted[i - 1].rating);
    }
  });
});

describe('productService.getProductById', () => {
  it('devuelve el producto correcto para un id existente', async () => {
    const product = await productService.getProductById(1);
    expect(product).not.toBeNull();
    expect(product.id).toBe(1);
  });

  it('devuelve null para un id que no existe', async () => {
    const product = await productService.getProductById(999999);
    expect(product).toBeNull();
  });
});

describe('productService.getRelatedProducts', () => {
  it('excluye productos sin stock de los relacionados', async () => {
    const related = await productService.getRelatedProducts(1);
    expect(related.every((p) => p.stock > 0)).toBe(true);
  });
});
