import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { sendSuccess, sendError } from '../utils/helpers';
import { asyncHandler } from '../middleware/errorHandler';

export const userController = {
  createUser: asyncHandler(async (req: Request, res: Response) => {
    const service = new UserService();
    const user = await service.createUser(req.body);

    // Don't send password in response
    const { password, ...userWithoutPassword } = user;

    sendSuccess(res, userWithoutPassword, 'User created successfully', 201);
  }),

  getUser: asyncHandler(async (req: Request, res: Response) => {
    const service = new UserService();
    const user = await service.getUserById(req.params.id);

    const { password, ...userWithoutPassword } = user;
    sendSuccess(res, userWithoutPassword);
  }),

  getAllUsers: asyncHandler(async (req: Request, res: Response) => {
    const service = new UserService();
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;

    const result = await service.getAllUsers(page, pageSize);

    // Remove passwords from all users
    const usersWithoutPasswords = result.users.map(({ password, ...rest }) => rest);

    sendSuccess(res, { ...result, users: usersWithoutPasswords });
  }),

  updateUser: asyncHandler(async (req: Request, res: Response) => {
    const service = new UserService();
    const user = await service.updateUser(req.params.id, req.body);

    const { password, ...userWithoutPassword } = user;
    sendSuccess(res, userWithoutPassword, 'User updated successfully');
  }),

  deleteUser: asyncHandler(async (req: Request, res: Response) => {
    const service = new UserService();
    await service.deleteUser(req.params.id);

    sendSuccess(res, null, 'User deleted successfully');
  }),

  changeUserStatus: asyncHandler(async (req: Request, res: Response) => {
    const service = new UserService();
    const { status } = req.body;

    const user = await service.changeUserStatus(req.params.id, status);

    const { password, ...userWithoutPassword } = user;
    sendSuccess(res, userWithoutPassword, 'User status updated successfully');
  }),
};
