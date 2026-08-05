import { normalize } from './extractKeywords.js';

/**
 * Puntos otorgados por cada tipo de coincidencia. Centralizados aqui
 * para que sea facil ajustar el comportamiento del agente sin tocar
 * la logica de calculo.
 */
export const SCORE_WEIGHTS = {
  EXACT_NAME_MATCH: 10,
  CATEGORY_MATCH: 8,
  SUBCATEGORY_MATCH: 7,
  TAG_MATCH: 5,
  DESCRIPTION_MATCH: 3,
  SPECIFICATION_MATCH: 5,
  FEATURED: 2,
  RELATED_TO_SELECTED: 4,
  WITHIN_BUDGET: 5,
  SLIGHTLY_OVER_BUDGET: -3,
  WAY_OVER_BUDGET: -10,
};

// Un producto se considera "levemente" sobre presupuesto si no supera
// este porcentaje extra; por encima de eso, la penalizacion es mayor.
const SLIGHT_OVERAGE_THRESHOLD = 0.15; // 15%

function includesNormalized(haystack, needle) {
  return normalize(haystack).includes(normalize(needle));
}

/**
 * Suma puntos por coincidencia de nombre, categoria, subcategoria,
 * tags, descripcion y especificaciones tecnicas, comparando contra
 * las palabras clave detectadas en el mensaje del usuario.
 */
function scoreTextMatches(product, analysis) {
  let score = 0;
  const { keywords, category } = analysis;

  const normalizedName = normalize(product.name);

  for (const keyword of keywords) {
    if (normalizedName.includes(keyword)) {
      score += SCORE_WEIGHTS.EXACT_NAME_MATCH;
      break; // Solo se otorga una vez por producto
    }
  }

  if (category && includesNormalized(product.category, category)) {
    score += SCORE_WEIGHTS.CATEGORY_MATCH;
  }

  if (
    category &&
    product.subcategory &&
    includesNormalized(product.subcategory, category)
  ) {
    score += SCORE_WEIGHTS.SUBCATEGORY_MATCH;
  }

  // Un tag puede tener varias palabras (ej. "gimnasio en casa"), por
  // lo que se compara contra cada palabra individual del tag en vez
  // de hacer includes() sobre la frase completa. Esto evita falsos
  // positivos como que el keyword "casa" coincida con el tag
  // "gimnasio en casa" solo por compartir esa palabra generica.
  const normalizedTagWords = new Set(
    (product.tags || []).flatMap((tag) => normalize(tag).split(/\s+/))
  );
  const hasTagMatch = keywords.some((keyword) => normalizedTagWords.has(keyword));
  if (hasTagMatch) {
    score += SCORE_WEIGHTS.TAG_MATCH;
  }

  const normalizedDescription = normalize(
    `${product.description} ${product.shortDescription}`
  );
  const hasDescriptionMatch = keywords.some((keyword) =>
    normalizedDescription.includes(keyword)
  );
  if (hasDescriptionMatch) {
    score += SCORE_WEIGHTS.DESCRIPTION_MATCH;
  }

  const specsText = normalize(
    Object.values(product.specifications || {}).join(' ')
  );
  const hasSpecMatch = keywords.some((keyword) => specsText.includes(keyword));
  if (hasSpecMatch) {
    score += SCORE_WEIGHTS.SPECIFICATION_MATCH;
  }

  return score;
}

/**
 * Suma o resta puntos segun la relacion del precio del producto con
 * el presupuesto indicado por el usuario. Si no hay presupuesto
 * definido, no aplica ningun ajuste.
 */
function scoreBudget(product, budget) {
  if (!budget || (budget.min === null && budget.max === null)) {
    return 0;
  }

  const { min, max } = budget;

  if (min !== null && product.price < min) {
    // Producto por debajo del presupuesto minimo deseado: se
    // considera fuera de rango pero no se penaliza fuertemente,
    // ya que puede ser una alternativa economica valida.
    return 0;
  }

  if (max !== null) {
    if (product.price <= max) {
      return SCORE_WEIGHTS.WITHIN_BUDGET;
    }

    const overageRatio = (product.price - max) / max;

    if (overageRatio <= SLIGHT_OVERAGE_THRESHOLD) {
      return SCORE_WEIGHTS.SLIGHTLY_OVER_BUDGET;
    }

    return SCORE_WEIGHTS.WAY_OVER_BUDGET;
  }

  // Solo hay minimo definido y el producto lo cumple.
  return SCORE_WEIGHTS.WITHIN_BUDGET;
}

/**
 * Otorga puntos si el producto esta relacionado con algun producto
 * ya seleccionado/mencionado por el usuario (analysis.relatedToIds).
 */
function scoreRelatedProducts(product, analysis) {
  const relatedToIds = analysis.relatedToIds || [];
  if (relatedToIds.length === 0) return 0;

  const isRelated = relatedToIds.some((id) =>
    (product.relatedProducts || []).includes(id)
  );

  return isRelated ? SCORE_WEIGHTS.RELATED_TO_SELECTED : 0;
}

/**
 * Calcula la relevancia total de un producto para una solicitud
 * analizada. Los productos sin stock o inactivos deben excluirse
 * ANTES de llamar a esta funcion (ver searchRelevantProducts).
 *
 * El bono de "destacado" y el ajuste de presupuesto solo se aplican
 * si el producto ya tiene alguna relevancia de contenido (nombre,
 * categoria, tags, descripcion o especificaciones). Esto evita que
 * un producto sin relacion alguna con la busqueda aparezca solo por
 * ser destacado o por casualidad de presupuesto.
 */
export function calculateRelevanceScore(product, analysis) {
  const contentScore =
    scoreTextMatches(product, analysis) + scoreRelatedProducts(product, analysis);

  if (contentScore <= 0) {
    return 0;
  }

  let score = contentScore;
  score += scoreBudget(product, analysis.budget);

  if (product.featured) {
    score += SCORE_WEIGHTS.FEATURED;
  }

  return score;
}
