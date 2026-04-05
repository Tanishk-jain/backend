import { Router } from 'express';
import { recordController } from '../controllers/recordController';
import { requireAuth, requirePermissions, requireAnyPermission } from '../middleware/accessControl';

const router = Router();

/**
 * Financial Records Routes
 */

// Create new financial record
router.post(
  '/',
  requireAuth,
  requirePermissions(['create_record']),
  recordController.createRecord
);

// Get all financial records with filters
router.get(
  '/',
  requireAuth,
  requirePermissions(['view_record']),
  recordController.getAllRecords
);

// Get recent records
router.get(
  '/recent',
  requireAuth,
  requirePermissions(['view_record']),
  recordController.getRecentRecords
);

// Get specific record
router.get(
  '/:id',
  requireAuth,
  requirePermissions(['view_record']),
  recordController.getRecord
);

// Update financial record
router.put(
  '/:id',
  requireAuth,
  requirePermissions(['update_record']),
  recordController.updateRecord
);

// Delete financial record
router.delete(
  '/:id',
  requireAuth,
  requirePermissions(['delete_record']),
  recordController.deleteRecord
);

export default router;
