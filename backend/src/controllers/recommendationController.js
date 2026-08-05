import { getRecommendationProvider } from '../services/providers/index.js';

/**
 * POST /api/recommendations
 * Recibe { message: string } y devuelve la respuesta generada por
 * el proveedor de recomendaciones activo (local por defecto).
 *
 * La validacion del body (campo requerido, tipo, longitud maxima)
 * se realiza en el middleware validateBody antes de llegar aqui.
 */
export async function generateRecommendations(req, res, next) {
  try {
    const { message } = req.body;
    const provider = getRecommendationProvider();

    const result = await provider.generateRecommendations(message);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
