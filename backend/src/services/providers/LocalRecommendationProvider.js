import { RecommendationProvider } from './RecommendationProvider.js';
import * as recommendationService from '../recommendationService.js';

/**
 * Proveedor de recomendaciones basado en reglas locales (palabras
 * clave, etiquetas y sistema de puntuacion), sin depender de
 * ninguna API externa de IA. Es el proveedor por defecto del
 * proyecto (RECOMMENDATION_PROVIDER=local).
 */
export class LocalRecommendationProvider extends RecommendationProvider {
  async generateRecommendations(message) {
    const analysis = recommendationService.analyzeUserRequest(message);
    return recommendationService.buildRecommendationResponse(analysis);
  }
}
