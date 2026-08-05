import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  records: [],
  readJsonFile: vi.fn(),
  writeJsonFile: vi.fn(),
  generateNextId: vi.fn(),
}));

vi.mock('../utils/fileDatabase.js', () => ({
  readJsonFile: db.readJsonFile,
  writeJsonFile: db.writeJsonFile,
  generateNextId: db.generateNextId,
}));

const { AUDIT_ACTIONS, getAuditLog, logAction } = await import('./auditService.js');

describe('auditService', () => {
  beforeEach(() => {
    db.records = [];
    db.readJsonFile.mockReset();
    db.writeJsonFile.mockReset();
    db.generateNextId.mockReset();

    db.readJsonFile.mockImplementation(async () => db.records);
    db.writeJsonFile.mockImplementation(async (_filePath, data) => {
      db.records = data;
    });
    db.generateNextId.mockImplementation((items) => {
      if (!items.length) return 1;
      return Math.max(...items.map((item) => item.id || 0)) + 1;
    });
  });

  it('registra una accion administrativa con metadatos completos', async () => {
    const entry = await logAction({
      adminId: 1,
      adminEmail: 'admin@tienda.com',
      action: AUDIT_ACTIONS.UPDATE_STOCK,
      entity: 'PRODUCT',
      entityId: 10,
      description: 'Stock actualizado.',
    });

    expect(entry).toMatchObject({
      id: 1,
      adminId: 1,
      adminEmail: 'admin@tienda.com',
      action: 'UPDATE_STOCK',
      entity: 'PRODUCT',
      entityId: 10,
      description: 'Stock actualizado.',
    });
    expect(entry.createdAt).toEqual(expect.any(String));
    expect(db.writeJsonFile).toHaveBeenCalledWith(expect.any(String), [entry]);
  });

  it('devuelve el historial ordenado y filtrado por accion y administrador', async () => {
    db.records = [
      {
        id: 1,
        adminId: 1,
        action: AUDIT_ACTIONS.LOGIN,
        createdAt: '2026-07-30T10:00:00.000Z',
      },
      {
        id: 2,
        adminId: 2,
        action: AUDIT_ACTIONS.UPDATE_STOCK,
        createdAt: '2026-07-30T11:00:00.000Z',
      },
      {
        id: 3,
        adminId: 1,
        action: AUDIT_ACTIONS.UPDATE_STOCK,
        createdAt: '2026-07-30T12:00:00.000Z',
      },
    ];

    const logs = await getAuditLog({ action: AUDIT_ACTIONS.UPDATE_STOCK, adminId: '1' });

    expect(logs).toEqual([
      expect.objectContaining({
        id: 3,
        adminId: 1,
        action: AUDIT_ACTIONS.UPDATE_STOCK,
      }),
    ]);
  });
});
