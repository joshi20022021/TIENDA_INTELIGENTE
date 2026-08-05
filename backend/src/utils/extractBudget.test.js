import { describe, it, expect } from 'vitest';
import { extractBudget } from './extractBudget.js';

describe('extractBudget', () => {
  it('detecta un presupuesto maximo con "menos de"', () => {
    const result = extractBudget('Quiero una laptop por menos de Q8000');
    expect(result.max).toBe(8000);
    expect(result.min).toBeNull();
  });

  it('detecta un presupuesto maximo con "maximo"', () => {
    const result = extractBudget('Mi presupuesto maximo es 5000');
    expect(result.max).toBe(5000);
  });

  it('detecta un presupuesto minimo con "mas de"', () => {
    const result = extractBudget('Busco algo de mas de 1000 quetzales');
    expect(result.min).toBe(1000);
    expect(result.max).toBeNull();
  });

  it('detecta un rango con "entre X y Y"', () => {
    const result = extractBudget('Quiero algo entre 1000 y 5000');
    expect(result.min).toBe(1000);
    expect(result.max).toBe(5000);
  });

  it('interpreta montos con simbolo de moneda sin truncarlos', () => {
    const result = extractBudget('Necesito algo por menos de Q8000');
    expect(result.max).toBe(8000);
  });

  it('interpreta montos con separador de miles', () => {
    const result = extractBudget('Mi presupuesto es de 8,000');
    expect(result.max).toBe(8000);
  });

  it('devuelve min y max nulos cuando no hay presupuesto en el mensaje', () => {
    const result = extractBudget('Necesito una laptop para programar');
    expect(result.min).toBeNull();
    expect(result.max).toBeNull();
  });

  it('devuelve valores nulos para mensajes vacios o invalidos', () => {
    expect(extractBudget('')).toEqual({ min: null, max: null });
    expect(extractBudget(null)).toEqual({ min: null, max: null });
  });
});
