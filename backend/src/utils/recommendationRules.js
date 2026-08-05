import { normalize } from './extractKeywords.js';

/**
 * Mapa de categorias del catalogo hacia palabras clave asociadas.
 * Se usa para detectar la categoria principal de la necesidad del
 * usuario a partir de su mensaje en lenguaje natural.
 *
 * Al agregar una nueva categoria de productos, agregar tambien sus
 * palabras clave aqui para que el agente pueda detectarla.
 */
export const CATEGORY_KEYWORDS = {
  Computadoras: [
    'computadora', 'laptop', 'notebook', 'pc', 'portatil', 'programar',
    'programacion', 'editar', 'edicion', 'video', 'gaming', 'gamer',
    'estudiar', 'trabajo', 'oficina', 'escritorio', 'desarrollador',
    'diseno', 'render',
  ],
  Accesorios: [
    'mouse', 'teclado', 'monitor', 'pantalla', 'disco', 'ssd',
    'almacenamiento', 'accesorio', 'espacio de trabajo',
  ],
  'Fotografía': [
    'camara', 'fotografia', 'fotos', 'foto', 'lente', 'tripode', 'video',
    'youtube', 'vlog', 'contenido', 'grabar', 'grabacion',
  ],
  Audio: [
    'audifonos', 'auriculares', 'parlante', 'bocina', 'microfono',
    'musica', 'sonido', 'podcast', 'streaming', 'escuchar',
  ],
  Hogar: [
    'hogar', 'cocina', 'licuadora', 'limpieza', 'aspiradora',
    'lampara', 'iluminacion', 'electrodomestico',
  ],
  Deportes: [
    'ejercicio', 'ejercitar', 'gimnasio', 'fitness', 'entrenar',
    'entrenamiento', 'bicicleta', 'ciclismo', 'pesas', 'cardio',
    'deporte', 'deportes', 'gym',
  ],
  Videojuegos: [
    'consola', 'videojuego', 'videojuegos', 'jugar', 'gamer', 'playstation',
    'control', 'gaming',
  ],
  'Instrumentos musicales': [
    'guitarra', 'piano', 'teclado musical', 'instrumento', 'musica',
    'tocar', 'principiante', 'musico',
  ],
  'Teléfonos': [
    'telefono', 'celular', 'smartphone', 'movil', 'iphone', 'samsung',
  ],
  Oficina: [
    'oficina', 'silla', 'escritorio', 'ergonomico', 'espacio de trabajo',
    'postura', 'trabajo',
  ],
};

/**
 * Frases que indican una intencion clara, mapeadas a una descripcion
 * legible de la intencion detectada. Se evalua sobre el texto
 * normalizado del mensaje.
 */
const INTENT_PATTERNS = [
  { pattern: /edita?r?.{0,15}(video|videos)/, intent: 'Comprar equipo para edición de video' },
  { pattern: /programa/, intent: 'Comprar equipo para programación' },
  { pattern: /(gimnasio|ejercicio|entrenar|fitness)/, intent: 'Equipar un espacio de ejercicio en casa' },
  { pattern: /(youtube|vlog|grabar|creador de contenido)/, intent: 'Comprar equipo para crear contenido de video' },
  { pattern: /guitarra|piano|instrumento|tocar/, intent: 'Comenzar a aprender un instrumento musical' },
  { pattern: /(espacio de trabajo|oficina|escritorio|postura)/, intent: 'Mejorar el espacio de trabajo u oficina' },
  { pattern: /(jugar|gaming|gamer|consola|videojuego)/, intent: 'Comprar equipo para gaming' },
  { pattern: /(telefono|celular|smartphone)/, intent: 'Comprar un teléfono' },
  { pattern: /(fotografia|fotos|camara)/, intent: 'Comprar equipo de fotografía' },
];

/**
 * Detecta la categoria principal analizando cuantas palabras clave
 * de cada categoria aparecen en el mensaje. Devuelve la categoria
 * con mas coincidencias, o null si no hay ninguna coincidencia
 * (mensaje ambiguo).
 */
export function detectCategory(message) {
  if (!message) return null;
  const normalized = normalize(message);

  let bestCategory = null;
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const score = keywords.reduce((acc, keyword) => {
      const normalizedKeyword = normalize(keyword);
      return normalized.includes(normalizedKeyword) ? acc + 1 : acc;
    }, 0);

    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  return bestScore > 0 ? bestCategory : null;
}

/**
 * Detecta la intencion del usuario a partir de patrones comunes.
 * Si no se reconoce ningun patron especifico, devuelve una intencion
 * generica basada en la categoria detectada (o un mensaje neutro si
 * tampoco hay categoria).
 */
export function detectIntent(message, category) {
  const normalized = normalize(message || '');

  for (const { pattern, intent } of INTENT_PATTERNS) {
    if (pattern.test(normalized)) {
      return intent;
    }
  }

  if (category) {
    return `Buscar productos en la categoría ${category}`;
  }

  return 'Explorar opciones de productos';
}

/**
 * Determina si una solicitud es demasiado ambigua para dar
 * recomendaciones confiables: sin categoria detectada y con muy
 * pocas palabras clave utiles.
 */
export function isAmbiguousRequest(category, keywords) {
  return !category && keywords.length < 2;
}
