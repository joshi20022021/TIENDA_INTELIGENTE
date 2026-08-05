/**
 * Extrae informacion de presupuesto (minimo y/o maximo) de un
 * mensaje en lenguaje natural. Soporta expresiones comunes en
 * espanol como:
 * - "menos de Q8000" / "menos de 8000 quetzales" -> max: 8000
 * - "maximo 5000" / "hasta 5000" -> max: 5000
 * - "minimo 1000" / "mas de 1000" / "desde 1000" -> min: 1000
 * - "entre 1000 y 5000" -> min: 1000, max: 5000
 * - "presupuesto de 3000" / "con 3000" -> max: 3000
 *
 * Los montos pueden venir con separadores de miles (1,000 o 1.000)
 * y con o sin simbolo de moneda (Q, $).
 */

function parseAmount(rawNumber) {
  // Elimina separadores de miles (coma o punto seguido de 3 digitos)
  // y conserva el punto decimal si aplica.
  const cleaned = rawNumber.replace(/[.,](?=\d{3}(\D|$))/g, '');
  return Number(cleaned);
}

const AMOUNT_PATTERN = '(?:[qQ$]\\s?)?(\\d+(?:[.,]\\d{3})*(?:\\.\\d{1,2})?)';

export function extractBudget(message) {
  if (!message || typeof message !== 'string') {
    return { min: null, max: null };
  }

  const text = message.toLowerCase();
  let min = null;
  let max = null;

  // Rango: "entre 1000 y 5000"
  const rangeMatch = text.match(
    new RegExp(`entre\\s+${AMOUNT_PATTERN}\\s+y\\s+${AMOUNT_PATTERN}`, 'i')
  );
  if (rangeMatch) {
    min = parseAmount(rangeMatch[1]);
    max = parseAmount(rangeMatch[2]);
    return { min, max };
  }

  // Conector opcional entre la palabra clave y el monto, para cubrir
  // frases como "maximo es 5000" o "presupuesto es de 8000".
  const CONNECTOR = '(?:\\s+es)?(?:\\s+de)?';

  // Maximo: "menos de", "maximo", "hasta", "por menos de"
  const maxMatch = text.match(
    new RegExp(
      `(?:menos de|maximo|máximo|hasta|no.{0,15}mas de|no.{0,15}más de)${CONNECTOR}\\s+${AMOUNT_PATTERN}`,
      'i'
    )
  );
  if (maxMatch) {
    max = parseAmount(maxMatch[1]);
  }

  // Minimo: "mas de", "minimo", "desde", "a partir de"
  const minMatch = text.match(
    new RegExp(`(?:mas de|más de|minimo|mínimo|desde|a partir de)${CONNECTOR}\\s+${AMOUNT_PATTERN}`, 'i')
  );
  if (minMatch) {
    min = parseAmount(minMatch[1]);
  }

  // Monto generico asociado a presupuesto: "presupuesto de 3000",
  // "con un presupuesto de 3000", "presupuesto es de 3000"
  if (min === null && max === null) {
    const genericMatch = text.match(
      new RegExp(`presupuesto${CONNECTOR}\\s+${AMOUNT_PATTERN}`, 'i')
    );
    if (genericMatch) {
      max = parseAmount(genericMatch[1]);
    }
  }

  return { min, max };
}
