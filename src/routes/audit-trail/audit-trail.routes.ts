import { Router } from 'express';
import {
  createAuditLog,
  getAuditLogs,
  getAuditStats,
  getAuditLogById,
} from '../../controllers/audit-trail.controller';

const router = Router();

// Create audit log
router.post('/', createAuditLog);

// Get audit logs with filtering and pagination
router.get('/', getAuditLogs);

// Get audit statistics
router.get('/stats', getAuditStats);

// Get single audit log by ID
router.get('/:id', getAuditLogById);

export default router;

