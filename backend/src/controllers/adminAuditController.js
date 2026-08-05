import * as auditService from '../services/auditService.js';

/**
 * GET /api/admin/audit
 * Admite ?action= y ?adminId= para filtrar el historial.
 */
export async function getAuditLog(req, res, next) {
  try {
    const { action, adminId } = req.query;
    const logs = await auditService.getAuditLog({ action, adminId });
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
}
