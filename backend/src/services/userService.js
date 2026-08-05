import { fileURLToPath } from 'url';
import path from 'path';
import { readJsonFile, writeJsonFile, generateNextId } from '../utils/fileDatabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const USERS_PATH = path.join(__dirname, '..', 'data', 'users.json');

export const ROLES = { ADMIN: 'ADMIN', CLIENT: 'CLIENT' };

/**
 * Devuelve todos los usuarios tal cual estan almacenados,
 * incluyendo el hash de la contraseña. Solo debe usarse
 * internamente (por ejemplo, para validar login); nunca se debe
 * exponer el resultado de esta funcion directamente en una
 * respuesta HTTP.
 */
export async function getAllUsersRaw() {
  return readJsonFile(USERS_PATH, []);
}

async function saveUsers(users) {
  await writeJsonFile(USERS_PATH, users);
}

/**
 * Busca un usuario por correo (comparacion insensible a
 * mayusculas/minusculas). Devuelve el registro completo, incluyendo
 * el hash de la contraseña.
 */
export async function findUserByEmail(email) {
  if (!email) return null;
  const users = await getAllUsersRaw();
  const normalizedEmail = email.trim().toLowerCase();
  return users.find((u) => u.email.toLowerCase() === normalizedEmail) || null;
}

/**
 * Busca un usuario por id. Devuelve el registro completo.
 */
export async function findUserById(id) {
  const users = await getAllUsersRaw();
  const numericId = Number(id);
  return users.find((u) => u.id === numericId) || null;
}

/**
 * Quita el campo password (hash) de un usuario antes de exponerlo
 * en cualquier respuesta HTTP. Debe usarse siempre antes de
 * devolver un usuario al cliente.
 */
export function toPublicUser(user) {
  if (!user) return null;
  const { password, ...publicUser } = user;
  return publicUser;
}

/**
 * Crea un usuario nuevo. Espera que el password ya venga cifrado
 * (hash de bcrypt); esta funcion no cifra contraseñas, solo
 * persiste el registro. Lanza un error si el correo ya existe.
 */
export async function createUser({ name, email, passwordHash, role = ROLES.CLIENT, active = true }) {
  const users = await getAllUsersRaw();
  const normalizedEmail = email.trim().toLowerCase();

  const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail);
  if (exists) {
    throw new Error(`Ya existe un usuario registrado con el correo "${email}".`);
  }

  const newUser = {
    id: generateNextId(users),
    name,
    email: normalizedEmail,
    password: passwordHash,
    role,
    active,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  await saveUsers(users);

  return newUser;
}

/**
 * Actualiza campos de un usuario existente (excepto id y password,
 * que se manejan con funciones dedicadas). Devuelve el usuario
 * actualizado o null si no existe.
 */
export async function updateUser(id, changes) {
  const users = await getAllUsersRaw();
  const numericId = Number(id);
  const index = users.findIndex((u) => u.id === numericId);

  if (index === -1) return null;

  users[index] = { ...users[index], ...changes, id: numericId };
  await saveUsers(users);

  return users[index];
}

/**
 * Devuelve todos los usuarios en formato publico (sin password),
 * para el panel administrativo.
 */
export async function getAllUsers() {
  const users = await getAllUsersRaw();
  return users.map(toPublicUser);
}

/**
 * Cambia el estado activo/inactivo de un usuario.
 */
export async function setUserStatus(id, active) {
  return updateUser(id, { active: Boolean(active) });
}

/**
 * Cambia el rol de un usuario (CLIENT <-> ADMIN).
 */
export async function setUserRole(id, role) {
  return updateUser(id, { role });
}

/**
 * Elimina un usuario de forma logica (active: false), preservando
 * el historial de pedidos y auditoria asociado a su id.
 */
export async function deleteUserLogical(id) {
  return updateUser(id, { active: false });
}
