import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  stored: null,
  readJsonFile: vi.fn(),
  writeJsonFile: vi.fn(),
}));

vi.mock('../utils/fileDatabase.js', () => ({
  readJsonFile: db.readJsonFile,
  writeJsonFile: db.writeJsonFile,
}));

const { DEFAULT_SETTINGS, getSettings, updateSettings } = await import('./settingsService.js');

describe('settingsService', () => {
  beforeEach(() => {
    db.stored = null;
    db.readJsonFile.mockReset();
    db.writeJsonFile.mockReset();

    db.readJsonFile.mockImplementation(async (_filePath, defaultValue) => db.stored || defaultValue);
    db.writeJsonFile.mockImplementation(async (_filePath, data) => {
      db.stored = data;
    });
  });

  it('devuelve la configuracion por defecto cuando no existe archivo previo', async () => {
    const settings = await getSettings();

    expect(settings).toMatchObject({
      storeName: DEFAULT_SETTINGS.storeName,
      currency: 'GTQ',
      allowGuestCheckout: true,
    });
  });

  it('actualiza y persiste la configuracion con metadata del administrador', async () => {
    const settings = await updateSettings(
      {
        storeName: 'Mi Tienda',
        currency: 'USD',
        shippingCost: 10,
      },
      7
    );

    expect(settings).toMatchObject({
      storeName: 'Mi Tienda',
      currency: 'USD',
      shippingCost: 10,
      updatedBy: 7,
    });
    expect(settings.updatedAt).toEqual(expect.any(String));
    expect(db.writeJsonFile).toHaveBeenCalledWith(expect.any(String), settings);
  });
});
