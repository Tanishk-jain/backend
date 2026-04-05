import { Router } from 'express';
import { userController } from '../controllers/userController';
import { requireAuth, requireAdmin, requirePermissions } from '../middleware/accessControl';

const router = Router();

/**
 * User Management Routes
 */

// Create new user (Admin only)
router.post(
  '/',
  requireAdmin,
  requirePermissions(['manage_users']),
  userController.createUser
);

// Get user by ID (Authenticated users)
router.get('/:id', requireAuth, userController.getUser);

// Get all users (Admin only)
router.get('/', requireAdmin, requirePermissions(['manage_users']), userController.getAllUsers);

// Update user (Admin or self)
router.put(
  '/:id',
  requireAuth,
  requirePermissions(['manage_users']),
  userController.updateUser
);

// Delete user (Admin only)
router.delete(
  '/:id',
  requireAdmin,
  requirePermissions(['manage_users']),
  userController.deleteUser
);

// Change user status (Admin only)
router.patch(
  '/:id/status',
  requireAdmin,
  requirePermissions(['manage_users']),
  userController.changeUserStatus
);

export default router;
