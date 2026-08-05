import { RecommendationProvider } from './RecommendationProvider.js';
import { LocalRecommendationProvider } from './LocalRecommendationProvider.js';
import * as recommendationService from '../recommendationService.js';
import { extractBudget } from '../../utils/extractBudget.js';
import { extractKeywords, isStopword } from '../../utils/extractKeywords.js';
import {
  CATEGORY_KEYWORDS,
  detectCategory,
  isAmbiguousRequest,
} from '../../utils/recommendationRules.js';
import { env } from '../../config/env.js';

const VALID_CATEGORIES = Object.keys(CATEGORY_KEYWORDS);

const SYSTEM_PROMPT = `Eres un analizador de intenciones de compra para una tienda en linea.
Categorias disponibles (usa EXACTAMENTE uno de estos valores o null): ${VALID_CATEGORIES.join(', ')}.
Tu tarea es leer el mensaje del usuario y devolver SOLO un JSON valido, sin texto adicional, sin explicaciones, con este formato exacto:
{"intent": "descripcion breve de la intencion en español, en minusculas", "category": "una categoria exacta de la lista o null", "keywords": ["palabra1", "palabra2", "palabra3"]}
Las keywords deben ser sustantivos o adjetivos relevantes del mensaje (producto, uso, caracteristicas), en español, sin palabras vacias como "quiero" o "necesito".`;

const REQUEST_TIMEOUT_MS = 25000;

/**
 * Proveedor de recomendaciones que usa un modelo local via Ollama
 * (por ejemplo qwen3:4b o qwen3:8b) para interpretar la intencion,
 * categoria y palabras clave del mensaje del usuario.
 *
 * La busqueda de productos, el calculo de relevancia y la seleccion
 * de recomendaciones principales/alternativas/complementarias siguen
 * siendo 100% deterministas sobre el catalogo real (buildRecommendationResponse),
 * el modelo de IA solo reemplaza la etapa de "entender" el mensaje.
 * Esto evita que el LLM "invente" productos que no existen.
 *
 * Si Ollama no responde o devuelve un JSON invalido, se hace fallback
 * automatico a LocalRecommendationProvider para no romper la
 * experiencia del usuario.
 */
export class OllamaRecommendationProvider extends RecommendationProvider {
  constructor() {
    super();
    this.fallbackProvider = new LocalRecommendationProvider();
  }

  async generateRecommendations(message) {
    try {
      const llmAnalysis = await this._askModel(message);
      const analysis = this._buildAnalysis(message, llmAnalysis);
      return await recommendationService.buildRecommendationResponse(analysis);
    } catch (error) {
      console.warn(
        `[OllamaRecommendationProvider] Fallback a proveedor local: ${error.message}`
      );
      return this.fallbackProvider.generateRecommendations(message);
    }
  }

  async _askModel(message) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${env.ollamaBaseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model: env.ollamaModel,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: message },
          ],
          stream: false,
          think: false,
          format: 'json',
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama respondió con estado ${response.status}`);
      }

      const data = await response.json();
      const content = data?.message?.content;

      if (!content) {
        throw new Error('Ollama no devolvió contenido en la respuesta.');
      }

      return JSON.parse(content);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  /**
   * Combina la salida del LLM con extraccion deterministica de
   * presupuesto y categoria.
   *
   * La categoria SIEMPRE se prioriza desde detectCategory (reglas
   * locales basadas en las palabras clave reales del catalogo), ya
   * que el LLM puede clasificar mal terminos ambiguos (por ejemplo,
   * "silla" podria interpretarse como Hogar en vez de Oficina) y una
   * categoria incorrecta hace que el sistema de puntuacion favorezca
   * productos sin relacion real con la busqueda. La categoria del
   * LLM solo se usa como respaldo si las reglas locales no detectan
   * ninguna coincidencia.
   */
  _buildAnalysis(message, llmAnalysis) {
    const budget = extractBudget(message);
    const localCategory = detectCategory(message);
    const category = localCategory || this._normalizeCategory(llmAnalysis.category);

    const llmKeywords = Array.isArray(llmAnalysis.keywords)
      ? llmAnalysis.keywords
          .map((k) => String(k).toLowerCase())
          .filter((k) => k.length > 2 && !isStopword(k))
      : [];

    // Se combinan las keywords del LLM con la extraccion local como
    // respaldo, para que el sistema de puntuacion por texto siga
    // funcionando incluso si el modelo devuelve pocas palabras clave.
    const keywords = Array.from(
      new Set([...llmKeywords, ...extractKeywords(message)])
    );

    const intent = llmAnalysis.intent || 'Explorar opciones de productos';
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
   * Compara la categoria devuelta por el modelo (que puede variar en
   * mayusculas, tildes o formato) contra la lista real de categorias
   * del catalogo, para asegurar que siempre se use el valor exacto
   * esperado por el resto del sistema (filtros, scoring, etc.)
   */
  _normalizeCategory(rawCategory) {
    if (!rawCategory || typeof rawCategory !== 'string') return null;

    const normalize = (text) =>
      text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

    const normalizedInput = normalize(rawCategory);
    const match = VALID_CATEGORIES.find(
      (cat) => normalize(cat) === normalizedInput
    );

    return match || null;
  }
}
