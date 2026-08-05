import { describe, it, expect } from 'vitest';
import * as recommendationService from './recommendationService.js';

describe('analyzeUserRequest', () => {
  it('extrae keywords, presupuesto, categoria e intencion de un mensaje', () => {
    const analysis = recommendationService.analyzeUserRequest(
      'Quiero una laptop para programar por menos de Q8000'
    );

    expect(analysis.category).toBe('Computadoras');
    expect(analysis.budget.max).toBe(8000);
    expect(analysis.keywords).toContain('laptop');
    expect(analysis.isAmbiguous).toBe(false);
  });

  it('marca como ambiguo un mensaje sin contenido reconocible', () => {
    const analysis = recommendationService.analyzeUserRequest('hola');
    expect(analysis.isAmbiguous).toBe(true);
  });
});

describe('searchRelevantProducts', () => {
  it('excluye productos sin stock de los resultados', async () => {
    const analysis = recommendationService.analyzeUserRequest('laptop para programar');
    const results = await recommendationService.searchRelevantProducts(analysis);

    expect(results.every((p) => p.stock > 0)).toBe(true);
  });

  it('ordena los resultados de mayor a menor relevancia', async () => {
    const analysis = recommendationService.analyzeUserRequest('laptop para programar');
    const results = await recommendationService.searchRelevantProducts(analysis);

    for (let i = 1; i < results.length; i++) {
      expect(results[i].relevanceScore).toBeLessThanOrEqual(results[i - 1].relevanceScore);
    }
  });
});

describe('getMainRecommendations', () => {
  it('excluye productos con relevancia cero', () => {
    const scored = [
      { id: 1, relevanceScore: 10 },
      { id: 2, relevanceScore: 0 },
      { id: 3, relevanceScore: 5 },
    ];
    const main = recommendationService.getMainRecommendations(scored);
    expect(main.every((p) => p.relevanceScore > 0)).toBe(true);
  });
});

describe('getComplementaryProducts', () => {
  it('sugiere productos complementarios segun complementaryCategories', async () => {
    const products = await recommendationService.searchRelevantProducts(
      recommendationService.analyzeUserRequest('silla para oficina')
    );
    const main = recommendationService.getMainRecommendations(products);
    const complementary = await recommendationService.getComplementaryProducts(main);

    expect(Array.isArray(complementary)).toBe(true);
    // Los complementarios no deben incluir productos ya en las principales.
    const mainIds = new Set(main.map((p) => p.id));
    expect(complementary.every((p) => !mainIds.has(p.id))).toBe(true);
  });

  it('devuelve arreglo vacio si no hay recomendaciones principales', async () => {
    const complementary = await recommendationService.getComplementaryProducts([]);
    expect(complementary).toEqual([]);
  });

  it('excluye productos sin stock de los complementarios', async () => {
    const products = await recommendationService.searchRelevantProducts(
      recommendationService.analyzeUserRequest('laptop para programar')
    );
    const main = recommendationService.getMainRecommendations(products);
    const complementary = await recommendationService.getComplementaryProducts(main);

    expect(complementary.every((p) => p.stock > 0)).toBe(true);
  });
});

describe('calculateEstimatedTotal', () => {
  it('suma correctamente el precio de los productos', () => {
    const products = [{ price: 100 }, { price: 250 }, { price: 50 }];
    expect(recommendationService.calculateEstimatedTotal(products)).toBe(400);
  });

  it('devuelve 0 para un arreglo vacio', () => {
    expect(recommendationService.calculateEstimatedTotal([])).toBe(0);
  });
});
