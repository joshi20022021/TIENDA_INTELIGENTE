import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { findUserByEmail, createUser, ROLES } from '../services/userService.js';

const SALT_ROUNDS = 10;

/**
 * Script para crear el administrador inicial de la tienda, a partir
 * de las variables de entorno ADMIN_NAME, ADMIN_EMAIL y
 * ADMIN_PASSWORD. Se ejecuta manualmente con:
 *
 *   npm run create-admin
 *
 * Es seguro ejecutarlo varias veces: si ya existe un usuario con el
 * correo indicado, el script no crea un duplicado y solo informa
 * que la cuenta ya existe.
 */
async function createAdmin() {
  const { adminName, adminEmail, adminPassword } = env;

  if (!adminEmail || !adminPassword) {
    console.error(
      '[ERROR] Debes definir ADMIN_EMAIL y ADMIN_PASSWORD en el archivo .env antes de ejecutar este script.'
    );
    process.exitCode = 1;
    return;
  }

  if (adminPassword.length < 6) {
    console.error('[ERROR] ADMIN_PASSWORD debe tener al menos 6 caracteres.');
    process.exitCode = 1;
    return;
  }

  const existing = await findUserByEmail(adminEmail);
  if (existing) {
    console.log(
      `[INFO] Ya existe un usuario con el correo "${adminEmail}" (id ${existing.id}, rol ${existing.role}). No se creó ningún duplicado.`
    );
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, SALT_ROUNDS);

  const admin = await createUser({
    name: adminName,
    email: adminEmail,
    passwordHash,
    role: ROLES.ADMIN,
    active: true,
  });

  console.log('✅ Administrador creado correctamente:');
  console.log(`   id: ${admin.id}`);
  console.log(`   nombre: ${admin.name}`);
  console.log(`   correo: ${admin.email}`);
  console.log(`   rol: ${admin.role}`);
}

createAdmin().catch((error) => {
  console.error('[ERROR] No se pudo crear el administrador:', error.message);
  process.exitCode = 1;
});
