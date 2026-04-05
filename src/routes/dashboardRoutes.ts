import { Router } from 'express';
import { dashboardController } from '../controllers/dashboardController';
import { requireAuth, requirePermissions } from '../middleware/accessControl';

const router = Router();

/**
 * Dashboard Analytics Routes
 */

// Get dashboard summary
router.get(
  '/summary',
  requireAuth,
  requirePermissions(['view_summary']),
  dashboardController.getSummary
);

// Get category breakdown
router.get(
  '/categories',
  requireAuth,
  requirePermissions(['view_analytics']),
  dashboardController.getCategoryBreakdown
);

// Get monthly balance trends
router.get(
  '/monthly-trends',
  requireAuth,
  requirePermissions(['view_analytics']),
  dashboardController.getMonthlyBalance
);

export default router;
