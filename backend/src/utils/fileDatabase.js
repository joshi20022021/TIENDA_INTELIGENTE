import { readFile, writeFile, rename, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

/**
 * Utilidades genericas para usar archivos JSON como una base de
 * datos temporal (usuarios, categorias, pedidos, inventario, etc).
 *
 * Esta capa esta pensada para ser reemplazada mas adelante por una
 * base de datos real (PostgreSQL o MongoDB): las funciones que
 * consuman readJsonFile/writeJsonFile no deberian cambiar su firma,
 * solo su implementacion interna.
 */

/**
 * Lee y parsea un archivo JSON. Si el archivo no existe, lo crea
 * con el valor por defecto indicado (por defecto, un arreglo vacio)
 * y lo devuelve. Si el contenido no es JSON valido, lanza un error
 * descriptivo en vez de dejar que el JSON.parse falle de forma
 * confusa.
 */
export async function readJsonFile(filePath, defaultValue = []) {
  if (!existsSync(filePath)) {
    await writeJsonFile(filePath, defaultValue);
    return defaultValue;
  }

  const raw = await readFile(filePath, 'utf-8');

  if (!raw || raw.trim().length === 0) {
    return defaultValue;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(
      `El archivo "${filePath}" no contiene JSON valido: ${error.message}`
    );
  }
}

/**
 * Escribe datos en un archivo JSON de forma seguro: escribe primero
 * en un archivo temporal y luego lo renombra al destino final. Esto
 * evita dejar el archivo original corrupto o vacio si el proceso se
 * interrumpe a la mitad de la escritura.
 */
export async function writeJsonFile(filePath, data) {
  const dir = path.dirname(filePath);
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }

  const tempPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  const json = JSON.stringify(data, null, 2);

  await writeFile(tempPath, json, 'utf-8');
  await rename(tempPath, filePath);
}

/**
 * Genera el siguiente id numerico disponible para un arreglo de
 * elementos que ya tienen un campo "id" numerico. Devuelve 1 si el
 * arreglo esta vacio.
 */
export function generateNextId(items) {
  if (!Array.isArray(items) || items.length === 0) return 1;
  const maxId = items.reduce((max, item) => Math.max(max, item.id || 0), 0);
  return maxId + 1;
}
