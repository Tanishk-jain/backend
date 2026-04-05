import { Request, Response, NextFunction } from 'express';
import { AuthenticatedUser } from '../types';
import { ForbiddenError, UnauthorizedError } from '../utils/helpers';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/**
 * Middleware to verify that user has certain permissions
 * Usage: app.post('/records', requirePermissions(['create_record']), controller);
 */
export const requirePermissions = (requiredPermissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const hasPermission = requiredPermissions.every((permission) =>
      req.user!.permissions.includes(permission)
    );

    if (!hasPermission) {
      throw new ForbiddenError(
        `Missing required permissions: ${requiredPermissions.join(', ')}`
      );
    }

    next();
  };
};

/**
 * Middleware to verify that user has any of the given permissions
 * Usage: app.get('/records', requireAnyPermission(['view_record']), controller);
 */
export const requireAnyPermission = (permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const hasPermission = permissions.some((permission) =>
      req.user!.permissions.includes(permission)
    );

    if (!hasPermission) {
      throw new ForbiddenError('Insufficient permissions to access this resource');
    }

    next();
  };
};

/**
 * Middleware to verify that user is authenticated
 */
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }
  next();
};

/**
 * Middleware to verify that user is an admin
 */
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }

  if (req.user.role?.name !== 'admin') {
    throw new ForbiddenError('Admin privileges required');
  }

  next();
};
