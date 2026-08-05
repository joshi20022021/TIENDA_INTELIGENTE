import { fileURLToPath } from 'url';
import path from 'path';
import { readJsonFile, writeJsonFile, generateNextId } from '../utils/fileDatabase.js';
import * as productService from './productService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOVEMENTS_PATH = path.join(__dirname, '..', 'data', 'inventoryMovements.json');

export const MOVEMENT_TYPES = { ENTRADA: 'ENTRADA', SALIDA: 'SALIDA', AJUSTE: 'AJUSTE' };

/**
 * Determina el estado de inventario de un producto segun las
 * reglas de negocio:
 *   stock === 0            -> "Agotado"
 *   stock <= minimumStock  -> "Poco stock"
 *   stock > minimumStock   -> "Disponible"
 */
export function getInventoryStatus(product) {
  const minimumStock = product.minimumStock ?? 0;

  if (product.stock === 0) return 'Agotado';
  if (product.stock <= minimumStock) return 'Poco stock';
  return 'Disponible';
}

/**
 * Devuelve el listado de inventario: todos los productos activos
 * con su stock, stock minimo, estado calculado y fecha de ultima
 * actualizacion (basada en el ultimo movimiento registrado, si
 * existe, o en la fecha de creacion del producto).
 */
export async function getInventoryList() {
  const products = await productService.getAllProductsRaw();
  const movements = await readJsonFile(MOVEMENTS_PATH, []);

  return products
    .filter((p) => p.active)
    .map((product) => {
      const productMovements = movements.filter((m) => m.productId === product.id);
      const lastMovement = productMovements.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      )[0];

      return {
        productId: product.id,
        productName: product.name,
        category: product.category,
        image: product.image,
        stock: product.stock,
        minimumStock: product.minimumStock ?? 0,
        status: getInventoryStatus(product),
        lastUpdatedAt: lastMovement?.createdAt || product.createdAt || null,
      };
    });
}

/**
 * Devuelve el historial completo de movimientos, mas reciente
 * primero. Si se indica productId, filtra solo los movimientos de
 * ese producto.
 */
export async function getMovements(productId = null) {
  const movements = await readJsonFile(MOVEMENTS_PATH, []);
  const filtered = productId
    ? movements.filter((m) => m.productId === Number(productId))
    : movements;

  return [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Registra un movimiento de inventario (ENTRADA, SALIDA o AJUSTE) y
 * actualiza el stock del producto en consecuencia:
 *   ENTRADA -> suma quantity al stock actual
 *   SALIDA  -> resta quantity al stock actual (nunca por debajo de 0)
 *   AJUSTE  -> establece el stock exactamente en quantity
 *
 * Devuelve { movement, product } con el movimiento creado y el
 * producto ya actualizado. Lanza un error si el producto no existe
 * o si una SALIDA supera el stock disponible.
 */
export async function registerMovement({ productId, type, quantity, reason, createdBy }) {
  const product = await productService.getProductById(productId);
  if (!product) {
    const error = new Error(`Producto con id ${productId} no encontrado.`);
    error.statusCode = 404;
    throw error;
  }

  const numericQuantity = Number(quantity);
  let newStock = product.stock;

  if (type === MOVEMENT_TYPES.ENTRADA) {
    newStock = product.stock + numericQuantity;
  } else if (type === MOVEMENT_TYPES.SALIDA) {
    if (numericQuantity > product.stock) {
      const error = new Error(
        `No se puede registrar una salida de ${numericQuantity} unidades: el stock actual es ${product.stock}.`
      );
      error.statusCode = 422;
      throw error;
    }
    newStock = product.stock - numericQuantity;
  } else if (type === MOVEMENT_TYPES.AJUSTE) {
    newStock = numericQuantity;
  }

  const updatedProduct = await productService.setProductStock(productId, newStock);

  const movements = await readJsonFile(MOVEMENTS_PATH, []);
  const movement = {
    id: generateNextId(movements),
    productId: Number(productId),
    type,
    quantity: numericQuantity,
    reason: reason || '',
    createdAt: new Date().toISOString(),
    createdBy,
  };

  movements.push(movement);
  await writeJsonFile(MOVEMENTS_PATH, movements);

  return { movement, product: updatedProduct };
}
