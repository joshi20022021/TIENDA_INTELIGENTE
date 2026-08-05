/**
 * Clase base (contrato) para cualquier proveedor de recomendaciones.
 * Cada proveedor concreto (Local, OpenAI, Gemini, Ollama, n8n, etc.)
 * debe extender esta clase e implementar generateRecommendations.
 *
 * Esto permite que el controlador y las rutas no sepan nada sobre
 * la implementacion concreta: solo dependen de este contrato.
 */
export class RecommendationProvider {
  // eslint-disable-next-line no-unused-vars
  async generateRecommendations(message) {
    throw new Error('Método no implementado: generateRecommendations');
  }
}
