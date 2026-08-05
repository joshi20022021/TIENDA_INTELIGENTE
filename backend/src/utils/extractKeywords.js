/**
 * Palabras vacias (stopwords) en espanol, incluyendo verbos de
 * intencion comunes ("quiero", "necesito", "busco") que no aportan
 * valor como palabra clave de busqueda de producto.
 * Las entradas ya estan sin acentos porque normalize() los elimina
 * antes de comparar.
 */
const STOPWORDS = new Set([
  'de', 'la', 'el', 'en', 'para', 'con', 'por', 'una', 'un', 'unos', 'unas',
  'que', 'es', 'mi', 'tu', 'su', 'lo', 'al', 'del', 'y', 'o', 'a', 'los',
  'las', 'se', 'me', 'te', 'le', 'nos', 'les', 'muy', 'mas', 'pero', 'como',
  'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas', 'soy',
  'eres', 'somos', 'son', 'ser', 'estar', 'estoy', 'estan', 'tengo',
  'tener', 'hay', 'sin', 'sobre', 'entre', 'hasta', 'desde', 'durante',
  'ya', 'no', 'si', 'tambien', 'quiero', 'quisiera', 'necesito', 'busco',
  'buscar', 'deseo', 'quiere', 'puedo', 'podria', 'algo', 'alguna',
  'algun', 'cosa', 'cosas', 'porque', 'cual', 'cuales', 'donde', 'cuando',
  // Palabras demasiado genericas: aparecen en tags/descripciones de
  // productos de categorias muy distintas (por ejemplo "casa" en
  // "gimnasio en casa" y en articulos de Hogar), por lo que no
  // ayudan a diferenciar la busqueda y generan coincidencias falsas
  // en el sistema de puntuacion.
  'casa', 'nuevo', 'nueva', 'bueno', 'buena', 'mejor',
]);

/**
 * Normaliza texto: minusculas y sin acentos, para que las
 * comparaciones sean consistentes sin importar como escriba el
 * usuario ("cámara" o "camara").
 */
function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Extrae las palabras clave relevantes de un mensaje del usuario,
 * eliminando stopwords, numeros sueltos (el presupuesto se extrae
 * por separado con extractBudget) y palabras muy cortas.
 */
export function extractKeywords(message) {
  if (!message || typeof message !== 'string') return [];

  const normalized = normalize(message);
  const words = normalized
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const keywords = words.filter(
    (word) => word.length > 2 && !STOPWORDS.has(word) && !/^\d+$/.test(word)
  );

  return Array.from(new Set(keywords));
}

/**
 * Indica si una palabra (ya normalizada o no) es una stopword. Se
 * usa tambien para filtrar palabras clave que provienen de fuentes
 * externas (por ejemplo, un LLM) y que deben pasar por el mismo
 * criterio de relevancia que la extraccion local.
 */
export function isStopword(word) {
  return STOPWORDS.has(normalize(word));
}

export { normalize };
