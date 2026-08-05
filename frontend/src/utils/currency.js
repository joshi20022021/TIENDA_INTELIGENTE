/**
 * Formatea un numero como moneda en Quetzales (GTQ).
 * Ejemplo: formatCurrency(1500) -> "Q1,500.00"
 */
export function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return `Q${value.toLocaleString('es-GT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
