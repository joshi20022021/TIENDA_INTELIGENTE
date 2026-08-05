import { env } from '../../config/env.js';
import { LocalRecommendationProvider } from './LocalRecommendationProvider.js';
import { OllamaRecommendationProvider } from './OllamaRecommendationProvider.js';

/**
 * Fabrica de proveedores de recomendaciones. Selecciona la
 * implementacion concreta segun la variable de entorno
 * RECOMMENDATION_PROVIDER (local | openai | gemini | ollama).
 *
 * Para agregar un nuevo proveedor en el futuro:
 * 1. Crear la clase en este mismo directorio, extendiendo
 *    RecommendationProvider e implementando generateRecommendations.
 * 2. Importarla aqui y agregar su caso al switch.
 * 3. Cambiar RECOMMENDATION_PROVIDER en el .env.
 *
 * Ejemplo (pendiente de implementar):
 *   case 'openai':
 *     return new OpenAIRecommendationProvider();
 *   case 'gemini':
 *     return new GeminiRecommendationProvider();
 *   case 'ollama':
 *     return new OllamaRecommendationProvider();
 */
export function getRecommendationProvider() {
  switch (env.recommendationProvider) {
    case 'local':
      return new LocalRecommendationProvider();
    case 'ollama':
      return new OllamaRecommendationProvider();
    // case 'openai':
    //   return new OpenAIRecommendationProvider();
    // case 'gemini':
    //   return new GeminiRecommendationProvider();
    default:
      console.warn(
        `Proveedor de recomendaciones "${env.recommendationProvider}" no reconocido. Usando "local" por defecto.`
      );
      return new LocalRecommendationProvider();
  }
}
