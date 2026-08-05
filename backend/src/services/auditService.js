import { fileURLToPath } from 'url';
import path from 'path';
import { readJsonFile, writeJsonFile, generateNextId } from '../utils/fileDatabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const AUDIT_PATH = path.join(__dirname, '..', 'data', 'auditLog.json');

/**
 * Acciones administrativas auditables. Mantenidas como constantes
 * para evitar strings sueltos inconsistentes en los controladores.
 */
export const AUDIT_ACTIONS = {
  LOGIN: 'LOGIN',
  CREATE_PRODUCT: 'CREATE_PRODUCT',
  UPDATE_PRODUCT: 'UPDATE_PRODUCT',
  UPDATE_PRODUCT_STATUS: 'UPDATE_PRODUCT_STATUS',
  DELETE_PRODUCT: 'DELETE_PRODUCT',
  UPDATE_STOCK: 'UPDATE_STOCK',
  CREATE_CATEGORY: 'CREATE_CATEGORY',
  UPDATE_CATEGORY: 'UPDATE_CATEGORY',
  UPDATE_CATEGORY_STATUS: 'UPDATE_CATEGORY_STATUS',
  DELETE_CATEGORY: 'DELETE_CATEGORY',
  UPDATE_ORDER_STATUS: 'UPDATE_ORDER_STATUS',
  CREATE_USER: 'CREATE_USER',
  UPDATE_USER: 'UPDATE_USER',
  UPDATE_USER_ROLE: 'UPDATE_USER_ROLE',
  DISABLE_USER: 'DISABLE_USER',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
};

/**
 * Registra una accion administrativa en el log de auditoria. Se
 * disena para ser "best effort": si el registro falla por algun
 * motivo, se registra el error en consola pero NUNCA debe romper
 * la operacion principal que se estaba auditando (por eso quien
 * llama a esta funcion normalmente no espera su resultado con
 * await bloqueante en el camino critico, o la envuelve en try/catch).
 */
export async function logAction({ adminId, adminEmail, action, entity, entityId, description }) {
  try {
    const logs = await readJsonFile(AUDIT_PATH, []);

    const entry = {
      id: generateNextId(logs),
      adminId,
      adminEmail,
      action,
      entity,
      entityId,
      description,
      createdAt: new Date().toISOString(),
    };

    logs.push(entry);
    await writeJsonFile(AUDIT_PATH, logs);

    return entry;
  } catch (error) {
    console.error('[AUDIT] No se pudo registrar la acción:', error.message);
    return null;
  }
}

/**
 * Devuelve el historial de auditoria, mas reciente primero. Admite
 * filtros opcionales por accion y por adminId.
 */
export async function getAuditLog({ action, adminId } = {}) {
  let logs = await readJsonFile(AUDIT_PATH, []);

  if (action) {
    logs = logs.filter((l) => l.action === action);
  }

  if (adminId !== undefined && adminId !== null && adminId !== '') {
    logs = logs.filter((l) => l.adminId === Number(adminId));
  }

  return [...logs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
