import api from './api';

/**
 * Envia el mensaje del usuario al agente de recomendaciones del
 * backend. Toda la logica de analisis, scoring y busqueda vive en
 * el servidor; el frontend solo envia el texto y muestra la
 * respuesta.
 */
export async function getRecommendations(message) {
  // Timeout mas amplio que el resto de la API: cuando el proveedor
  // activo es un modelo de IA (Ollama, OpenAI, etc.) la respuesta
  // puede tardar varios segundos.
  const { data } = await api.post('/recommendations', { message }, { timeout: 30000 });
  return data;
}
