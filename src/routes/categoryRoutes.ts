import { Router } from 'express';
import { categoryController } from '../controllers/categoryController';
import { requireAuth, requirePermissions, requireAdmin } from '../middleware/accessControl';

const router = Router();

/**
 * Category Management Routes
 */

// Create new category (Admin only)
router.post(
  '/',
  requireAdmin,
  requirePermissions(['manage_users']),
  categoryController.createCategory
);

// Get all categories
router.get('/', requireAuth, categoryController.getAllCategories);

// Get specific category
router.get('/:id', requireAuth, categoryController.getCategory);

// Update category (Admin only)
router.put(
  '/:id',
  requireAdmin,
  requirePermissions(['manage_users']),
  categoryController.updateCategory
);

// Delete category (Admin only)
router.delete(
  '/:id',
  requireAdmin,
  requirePermissions(['manage_users']),
  categoryController.deleteCategory
);

export default router;
