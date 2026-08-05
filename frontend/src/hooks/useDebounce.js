import { useEffect, useState } from 'react';

/**
 * Devuelve una version "retrasada" del valor recibido. Util para
 * inputs de busqueda: evita disparar una peticion HTTP en cada
 * pulsacion de tecla, esperando a que el usuario deje de escribir.
 */
export function useDebounce(value, delayMs = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timeoutId);
  }, [value, delayMs]);

  return debouncedValue;
}
