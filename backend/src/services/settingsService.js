import { fileURLToPath } from 'url';
import path from 'path';
import { readJsonFile, writeJsonFile } from '../utils/fileDatabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SETTINGS_PATH = path.join(__dirname, '..', 'data', 'storeSettings.json');

export const DEFAULT_SETTINGS = {
  storeName: 'Tienda Inteligente',
  tagline: 'Tecnologia, hogar y estilo de vida en un solo lugar',
  supportEmail: 'soporte@tienda.com',
  supportPhone: '+502 0000-0000',
  address: 'Ciudad de Guatemala, Guatemala',
  currency: 'GTQ',
  taxRate: 0,
  shippingCost: 25,
  freeShippingThreshold: 500,
  lowStockThreshold: 3,
  orderPrefix: 'TI',
  allowGuestCheckout: true,
  maintenanceMode: false,
  featuredProductsEnabled: true,
  recommendationsEnabled: true,
  updatedAt: null,
  updatedBy: null,
};

export async function getSettings() {
  const stored = await readJsonFile(SETTINGS_PATH, DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored };
}

export async function updateSettings(changes, adminId) {
  const current = await getSettings();
  const next = {
    ...current,
    ...changes,
    updatedAt: new Date().toISOString(),
    updatedBy: adminId,
  };

  await writeJsonFile(SETTINGS_PATH, next);
  return next;
}
