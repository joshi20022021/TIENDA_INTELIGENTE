import { describe, it, expect } from 'vitest';
import { calculateRelevanceScore } from './relevanceScore.js';

function makeProduct(overrides = {}) {
  return {
    id: 1,
    name: 'Laptop Dell Inspiron 15',
    description: 'Laptop versatil ideal para trabajo de oficina y estudio.',
    shortDescription: 'Laptop confiable para trabajo y estudio',
    price: 6500,
    category: 'Computadoras',
    subcategory: 'Laptops',
    tags: ['trabajo', 'oficina', 'portatil', 'estudiante'],
    specifications: { processor: 'Intel Core i5', ram: '8 GB' },
    relatedProducts: [2, 3],
    featured: true,
    stock: 10,
    active: true,
    ...overrides,
  };
}

function makeAnalysis(overrides = {}) {
  return {
    keywords: [],
    category: null,
    budget: { min: null, max: null },
    relatedToIds: [],
    ...overrides,
  };
}

describe('calculateRelevanceScore', () => {
  it('otorga 0 puntos cuando no hay ninguna coincidencia de contenido', () => {
    const product = makeProduct();
    const analysis = makeAnalysis({ keywords: ['guitarra'], category: 'Instrumentos musicales' });
    expect(calculateRelevanceScore(product, analysis)).toBe(0);
  });

  it('otorga puntos por coincidencia de categoria', () => {
    const product = makeProduct();
    const analysis = makeAnalysis({ category: 'Computadoras' });
    expect(calculateRelevanceScore(product, analysis)).toBeGreaterThan(0);
  });

  it('otorga mas puntos cuando el producto esta dentro del presupuesto', () => {
    const product = makeProduct({ price: 5000 });
    const withinBudget = makeAnalysis({ category: 'Computadoras', budget: { min: null, max: 8000 } });
    const noBudget = makeAnalysis({ category: 'Computadoras', budget: { min: null, max: null } });

    const scoreWithBudget = calculateRelevanceScore(product, withinBudget);
    const scoreWithoutBudget = calculateRelevanceScore(product, noBudget);

    expect(scoreWithBudget).toBeGreaterThan(scoreWithoutBudget);
  });

  it('penaliza fuertemente un producto muy por encima del presupuesto', () => {
    const product = makeProduct({ price: 20000, category: 'Computadoras' });
    const analysis = makeAnalysis({ category: 'Computadoras', budget: { min: null, max: 5000 } });

    const scoreOverBudget = calculateRelevanceScore(product, analysis);

    const cheaperProduct = makeProduct({ price: 4000, category: 'Computadoras' });
    const scoreWithinBudget = calculateRelevanceScore(cheaperProduct, analysis);

    expect(scoreOverBudget).toBeLessThan(scoreWithinBudget);
  });

  it('otorga puntos extra por ser producto destacado, solo si ya hay contenido relevante', () => {
    const featured = makeProduct({ featured: true, category: 'Computadoras' });
    const notFeatured = makeProduct({ featured: false, category: 'Computadoras' });
    const analysis = makeAnalysis({ category: 'Computadoras' });

    expect(calculateRelevanceScore(featured, analysis)).toBeGreaterThan(
      calculateRelevanceScore(notFeatured, analysis)
    );
  });

  it('no otorga el bono de destacado si el producto no tiene relacion con la busqueda', () => {
    const product = makeProduct({ featured: true, category: 'Computadoras', tags: ['trabajo'] });
    const analysis = makeAnalysis({ category: 'Deportes', keywords: ['bicicleta'] });

    expect(calculateRelevanceScore(product, analysis)).toBe(0);
  });

  it('otorga puntos por coincidencia con tags', () => {
    const product = makeProduct({ category: 'Otra', tags: ['ergonomico'] });
    const analysis = makeAnalysis({ keywords: ['ergonomico'] });
    expect(calculateRelevanceScore(product, analysis)).toBeGreaterThan(0);
  });

  it('otorga puntos por relacion con un producto ya seleccionado', () => {
    const product = makeProduct({ category: 'Otra', tags: [], relatedProducts: [99] });
    const analysis = makeAnalysis({ relatedToIds: [99] });
    expect(calculateRelevanceScore(product, analysis)).toBeGreaterThan(0);
  });
});
