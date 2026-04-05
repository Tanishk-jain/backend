import { Request, Response, NextFunction } from 'express';
import AppDataSource from '../database/connection';
import { User } from '../database/entities/User';
import { UnauthorizedError } from '../utils/helpers';

/**
 * Mock authentication middleware
 * In production, this would verify JWT tokens
 * For demo purposes, we use a mock user context passed via header
 */
export const authenticateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get user ID from X-User-ID header (for demo/testing)
    const userId = req.headers['x-user-id'] as string;

    if (!userId) {
      // For demo purposes, allow requests without authentication
      // In production, this would throw an error
      return next();
    }

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { id: userId },
      relations: ['role', 'role.permissions'],
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    if (!user.role) {
      throw new UnauthorizedError('User role not assigned');
    }

    // Attach authenticated user to request
    const permissions = user.role.permissions?.map((p) => p.name) || [];
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      status: user.status,
      role: user.role,
      permissions,
    };

    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Authentication failed');
  }
};
