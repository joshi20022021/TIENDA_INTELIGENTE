import { describe, it, expect } from 'vitest';
import { detectCategory, isAmbiguousRequest } from './recommendationRules.js';

describe('detectCategory', () => {
  it('detecta la categoria Computadoras para mensajes de edicion de video', () => {
    expect(detectCategory('Necesito una computadora para editar videos')).toBe('Computadoras');
  });

  it('detecta la categoria Deportes para ejercicio en casa', () => {
    expect(detectCategory('Necesito equipo para hacer ejercicio en casa')).toBe('Deportes');
  });

  it('detecta la categoria Fotografia para grabar contenido de YouTube', () => {
    expect(detectCategory('Busco una camara para grabar videos de YouTube')).toBe('Fotografía');
  });

  it('detecta la categoria Oficina para "silla"', () => {
    expect(detectCategory('necesito una silla')).toBe('Oficina');
  });

  it('detecta la categoria Instrumentos musicales para guitarra', () => {
    expect(detectCategory('Quiero comprar una guitarra para principiantes')).toBe('Instrumentos musicales');
  });

  it('devuelve null cuando el mensaje no tiene palabras clave reconocibles', () => {
    expect(detectCategory('hola')).toBeNull();
  });

  it('devuelve null para mensaje vacio', () => {
    expect(detectCategory('')).toBeNull();
  });
});

describe('isAmbiguousRequest', () => {
  it('considera ambiguo un mensaje sin categoria y con pocas palabras clave', () => {
    expect(isAmbiguousRequest(null, ['hola'])).toBe(true);
  });

  it('no considera ambiguo un mensaje con categoria detectada', () => {
    expect(isAmbiguousRequest('Computadoras', ['laptop'])).toBe(false);
  });

  it('no considera ambiguo un mensaje sin categoria pero con varias palabras clave', () => {
    expect(isAmbiguousRequest(null, ['palabra1', 'palabra2', 'palabra3'])).toBe(false);
  });
});
