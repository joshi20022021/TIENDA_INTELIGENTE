import * as productService from './productService.js';
import { extractKeywords } from '../utils/extractKeywords.js';
import { extractBudget } from '../utils/extractBudget.js';
import {
  detectCategory,
  detectIntent,
  isAmbiguousRequest,
} from '../utils/recommendationRules.js';
import { calculateRelevanceScore } from '../utils/relevanceScore.js';

const MAIN_RECOMMENDATIONS_LIMIT = 3;
const ALTERNATIVE_RECOMMENDATIONS_LIMIT = 3;
const COMPLEMENTARY_RECOMMENDATIONS_LIMIT = 4;

/**
 * Analiza el mensaje del usuario y extrae toda la informacion que el
 * agente necesita para buscar y puntuar productos: palabras clave,
 * presupuesto, categoria detectada e intencion.
 */
export function analyzeUserRequest(message) {
  const keywords = extractKeywords(message);
  const budget = extractBudget(message);
  const category = detectCategory(message);
  const intent = detectIntent(message, category);
  const ambiguous = isAmbiguousRequest(category, keywords);

  return {
    originalMessage: message,
    keywords,
    budget,
    category,
    intent,
    isAmbiguous: ambiguous,
    relatedToIds: [],
  };
}

/**
 * Busca productos candidatos para una solicitud ya analizada.
 * Excluye productos inactivos (ya filtrados por getAllProducts) y
 * sin stock, y calcula la relevancia de cada uno.
 * Devuelve el arreglo ordenado de mayor a menor relevancia.
 */
export async function searchRelevantProducts(analysis) {
  const allProducts = await productService.getAllProducts();
  const inStockProducts = allProducts.filter((p) => p.stock > 0);

  const scored = inStockProducts.map((product) => ({
    ...product,
    relevanceScore: calculateRelevanceScore(product, analysis),
  }));

  return scored.sort((a, b) => b.relevanceScore - a.relevanceScore);
}

/**
 * Selecciona las recomendaciones principales: los productos con
 * mejor puntuacion, siempre que tengan una relevancia minima
 * (score > 0) para evitar recomendar productos sin relacion alguna
 * con la solicitud.
 */
export function getMainRecommendations(scoredProducts) {
  return scoredProducts
    .filter((p) => p.relevanceScore > 0)
    .slice(0, MAIN_RECOMMENDATIONS_LIMIT);
}

/**
 * Selecciona recomendaciones alternativas: productos relevantes que
 * no quedaron entre las principales, util para ofrecer otras
 * opciones dentro de la misma busqueda.
 */
export function getAlternativeRecommendations(scoredProducts, mainRecommendations) {
  const mainIds = new Set(mainRecommendations.map((p) => p.id));

  return scoredProducts
    .filter((p) => !mainIds.has(p.id) && p.relevanceScore > 0)
    .slice(0, ALTERNATIVE_RECOMMENDATIONS_LIMIT);
}

/**
 * Busca productos complementarios a las recomendaciones principales,
 * a partir del campo complementaryCategories de cada producto
 * principal (por ejemplo, una laptop sugiere Mouse y Monitores).
 */
export async function getComplementaryProducts(mainRecommendations) {
  if (mainRecommendations.length === 0) return [];

  const allProducts = await productService.getAllProducts();
  const mainIds = new Set(mainRecommendations.map((p) => p.id));

  const complementaryCategories = new Set();
  mainRecommendations.forEach((product) => {
    (product.complementaryCategories || []).forEach((cat) =>
      complementaryCategories.add(cat.toLowerCase())
    );
  });

  if (complementaryCategories.size === 0) return [];

  const complementary = allProducts.filter((product) => {
    if (mainIds.has(product.id) || product.stock <= 0) return false;
    return (
      complementaryCategories.has(product.subcategory.toLowerCase()) ||
      complementaryCategories.has(product.category.toLowerCase())
    );
  });

  return complementary
    .sort((a, b) => b.rating - a.rating)
    .slice(0, COMPLEMENTARY_RECOMMENDATIONS_LIMIT);
}

/**
 * Genera una explicacion legible de por que se recomienda un
 * producto especifico, basada en los factores que aportaron puntos
 * en su relevancia.
 */
export function generateRecommendationExplanation(product, analysis) {
  const reasons = [];
  const { keywords, category, budget } = analysis;

  if (category && product.category.toLowerCase().includes(category.toLowerCase())) {
    reasons.push(`pertenece a la categoría ${product.category}`);
  }

  const matchedTags = (product.tags || []).filter((tag) =>
    keywords.some((keyword) => tag.toLowerCase().includes(keyword))
  );
  if (matchedTags.length > 0) {
    reasons.push(`está etiquetado para ${matchedTags.slice(0, 2).join(' y ')}`);
  }

  if (product.featured) {
    reasons.push('es uno de nuestros productos destacados');
  }

  if (budget?.max && product.price <= budget.max) {
    reasons.push('se ajusta a tu presupuesto');
  } else if (budget?.max && product.price > budget.max) {
    reasons.push('supera ligeramente el presupuesto indicado, pero ofrece buen valor');
  }

  if (product.rating >= 4.5) {
    reasons.push(`tiene una excelente calificación (${product.rating}⭐)`);
  }

  if (reasons.length === 0) {
    return `${product.name} es una opción relevante para tu búsqueda.`;
  }

  return `${product.name} es una buena opción porque ${reasons.join(', ')}.`;
}

/**
 * Calcula el precio total estimado de un conjunto de productos
 * (tipicamente las recomendaciones principales).
 */
export function calculateEstimatedTotal(products) {
  return products.reduce((sum, product) => sum + product.price, 0);
}

/**
 * Construye la respuesta completa del agente (principales,
 * alternativas, complementarios, total estimado y mensaje) a partir
 * de un objeto de analisis ya resuelto. Es compartida por todos los
 * proveedores (Local, Ollama, OpenAI, etc.) para que cada uno solo
 * necesite producir el "analysis" y delegar el resto de la logica
 * (busqueda, scoring, complementarios) a esta funcion.
 */
export async function buildRecommendationResponse(analysis) {
  if (analysis.isAmbiguous) {
    return {
      userRequest: analysis.originalMessage,
      detectedIntent: analysis.intent,
      detectedCategory: analysis.category,
      keywords: analysis.keywords,
      budget: analysis.budget,
      mainRecommendations: [],
      alternativeRecommendations: [],
      complementaryRecommendations: [],
      estimatedTotal: 0,
      message: generateResponseMessage({
        analysis,
        mainRecommendations: [],
        estimatedTotal: 0,
      }),
    };
  }

  const scoredProducts = await searchRelevantProducts(analysis);
  const mainRecommendations = getMainRecommendations(scoredProducts);
  const alternativeRecommendations = getAlternativeRecommendations(
    scoredProducts,
    mainRecommendations
  );
  const complementaryRecommendations = await getComplementaryProducts(mainRecommendations);
  const estimatedTotal = calculateEstimatedTotal(mainRecommendations);

  const withExplanations = (products) =>
    products.map((product) => ({
      ...product,
      explanation: generateRecommendationExplanation(product, analysis),
    }));

  return {
    userRequest: analysis.originalMessage,
    detectedIntent: analysis.intent,
    detectedCategory: analysis.category,
    keywords: analysis.keywords,
    budget: analysis.budget,
    mainRecommendations: withExplanations(mainRecommendations),
    alternativeRecommendations: withExplanations(alternativeRecommendations),
    complementaryRecommendations,
    estimatedTotal,
    message: generateResponseMessage({ analysis, mainRecommendations, estimatedTotal }),
  };
}

/**
 * Genera el mensaje general de respuesta del agente, incluyendo la
 * advertencia si el total estimado supera el presupuesto maximo
 * indicado por el usuario.
 */
export function generateResponseMessage({ analysis, mainRecommendations, estimatedTotal }) {
  if (analysis.isAmbiguous) {
    return 'No logré identificar bien qué necesitas. ¿Podrías darme más detalles, como el tipo de producto, su uso principal o tu presupuesto?';
  }

  if (mainRecommendations.length === 0) {
    return 'No encontré productos disponibles que coincidan con tu solicitud. Intenta describir tu necesidad de otra forma o ajustar el presupuesto.';
  }

  let message = `Estas opciones son adecuadas para: ${analysis.intent.toLowerCase()}.`;

  if (analysis.budget?.max) {
    if (estimatedTotal > analysis.budget.max) {
      message += ` Ten en cuenta que el total estimado (Q${estimatedTotal.toFixed(2)}) supera tu presupuesto de Q${analysis.budget.max.toFixed(2)}.`;
    } else {
      message += ` El total estimado (Q${estimatedTotal.toFixed(2)}) se ajusta a tu presupuesto de Q${analysis.budget.max.toFixed(2)}.`;
    }
  }

  return message;
}
