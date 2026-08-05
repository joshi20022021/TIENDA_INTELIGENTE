import bcrypt from 'bcryptjs';
import * as userService from '../services/userService.js';
import { AppError } from '../middleware/errorHandler.js';
import { sanitizeString } from '../middleware/validateRequest.js';
import { logAction, AUDIT_ACTIONS } from '../services/auditService.js';

const SALT_ROUNDS = 10;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 150;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    throw new AppError('El id del usuario debe ser numérico.', 400);
  }
  return Number(rawId);
}

/**
 * GET /api/admin/users
 * Admite ?q= para buscar por nombre o correo.
 */
export async function getUsers(req, res, next) {
  try {
    const { q } = req.query;
    let users = await userService.getAllUsers();

    if (q) {
      const term = q.toLowerCase().trim();
      users = users.filter(
        (u) => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)
      );
    }

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/users/:id
 */
export async function getUserById(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const user = await userService.findUserById(id);

    if (!user) {
      throw new AppError(`Usuario con id ${id} no encontrado.`, 404);
    }

    res.status(200).json({ success: true, data: userService.toPublicUser(user) });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/users
 * Permite al administrador crear otros usuarios, incluyendo otros
 * administradores.
 */
export async function createUser(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    const errors = [];

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      errors.push('El nombre es obligatorio.');
    } else if (name.length > MAX_NAME_LENGTH) {
      errors.push(`El nombre no debe superar ${MAX_NAME_LENGTH} caracteres.`);
    }

    if (!email || typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
      errors.push('El correo electrónico no es válido.');
    } else if (email.length > MAX_EMAIL_LENGTH) {
      errors.push(`El correo no debe superar ${MAX_EMAIL_LENGTH} caracteres.`);
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      errors.push('La contraseña debe tener al menos 6 caracteres.');
    }

    if (role && ![userService.ROLES.ADMIN, userService.ROLES.CLIENT].includes(role)) {
      errors.push('El rol debe ser ADMIN o CLIENT.');
    }

    if (errors.length > 0) {
      throw new AppError('Error de validación en el usuario.', 422, errors);
    }

    const existing = await userService.findUserByEmail(email);
    if (existing) {
      throw new AppError(`Ya existe un usuario registrado con el correo "${email}".`, 409);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await userService.createUser({
      name: sanitizeString(name),
      email: email.trim().toLowerCase(),
      passwordHash,
      role: role || userService.ROLES.CLIENT,
      active: true,
    });

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.CREATE_USER,
      entity: 'USER',
      entityId: user.id,
      description: `Se creó el usuario "${user.name}" (${user.email}) con rol ${user.role}.`,
    });

    res.status(201).json({
      success: true,
      message: 'Usuario creado correctamente.',
      data: userService.toPublicUser(user),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/users/:id
 * Edicion basica (nombre). El correo, password, rol y estado tienen
 * endpoints dedicados para aplicar sus reglas de negocio especificas.
 */
export async function updateUser(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const { name } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new AppError('El nombre es obligatorio.', 422);
    }

    if (name.length > MAX_NAME_LENGTH) {
      throw new AppError(`El nombre no debe superar ${MAX_NAME_LENGTH} caracteres.`, 422);
    }

    const updated = await userService.updateUser(id, { name: sanitizeString(name) });
    if (!updated) {
      throw new AppError(`Usuario con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_USER,
      entity: 'USER',
      entityId: updated.id,
      description: `Se actualizo el usuario "${updated.name}" (${updated.email}).`,
    });

    res.status(200).json({
      success: true,
      message: 'Usuario actualizado correctamente.',
      data: userService.toPublicUser(updated),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/users/:id/status
 * Body: { active: boolean }
 * Regla: un administrador no puede desactivar su propia cuenta.
 */
export async function updateUserStatus(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const { active } = req.body;

    if (typeof active !== 'boolean') {
      throw new AppError('El campo "active" es obligatorio y debe ser booleano.', 422);
    }

    if (id === req.user.id && active === false) {
      throw new AppError('No puedes desactivar tu propia cuenta.', 403);
    }

    const updated = await userService.setUserStatus(id, active);
    if (!updated) {
      throw new AppError(`Usuario con id ${id} no encontrado.`, 404);
    }

    if (!active) {
      logAction({
        adminId: req.user.id,
        adminEmail: req.user.email,
        action: AUDIT_ACTIONS.DISABLE_USER,
        entity: 'USER',
        entityId: updated.id,
        description: `Se desactivó el usuario "${updated.name}" (${updated.email}).`,
      });
    }

    res.status(200).json({
      success: true,
      message: active ? 'Usuario activado correctamente.' : 'Usuario desactivado correctamente.',
      data: userService.toPublicUser(updated),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/admin/users/:id/role
 * Body: { role: 'ADMIN' | 'CLIENT' }
 * Regla: un administrador no puede quitarse su propio rol de ADMIN
 * (para evitar quedar sin ningun administrador con acceso).
 */
export async function updateUserRole(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const { role } = req.body;

    if (!role || ![userService.ROLES.ADMIN, userService.ROLES.CLIENT].includes(role)) {
      throw new AppError('El campo "role" debe ser ADMIN o CLIENT.', 422);
    }

    if (id === req.user.id && role !== userService.ROLES.ADMIN) {
      throw new AppError('No puedes quitarte tu propio rol de administrador.', 403);
    }

    const updated = await userService.setUserRole(id, role);
    if (!updated) {
      throw new AppError(`Usuario con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.UPDATE_USER_ROLE,
      entity: 'USER',
      entityId: updated.id,
      description: `Se cambió el rol de "${updated.name}" (${updated.email}) a ${role}.`,
    });

    res.status(200).json({
      success: true,
      message: 'Rol actualizado correctamente.',
      data: userService.toPublicUser(updated),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/admin/users/:id
 * Eliminacion logica (active: false). Regla: un administrador no
 * puede eliminar su propia cuenta.
 */
export async function deleteUser(req, res, next) {
  try {
    const id = parseId(req.params.id);

    if (id === req.user.id) {
      throw new AppError('No puedes eliminar tu propia cuenta.', 403);
    }

    const updated = await userService.deleteUserLogical(id);
    if (!updated) {
      throw new AppError(`Usuario con id ${id} no encontrado.`, 404);
    }

    logAction({
      adminId: req.user.id,
      adminEmail: req.user.email,
      action: AUDIT_ACTIONS.DISABLE_USER,
      entity: 'USER',
      entityId: updated.id,
      description: `Se eliminó (desactivó) el usuario "${updated.name}" (${updated.email}).`,
    });

    res.status(200).json({
      success: true,
      message: 'Usuario eliminado correctamente.',
      data: userService.toPublicUser(updated),
    });
  } catch (error) {
    next(error);
  }
}
