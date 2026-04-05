import { Request, Response } from 'express';
import { CategoryService } from '../services/CategoryService';
import { sendSuccess, sendError } from '../utils/helpers';
import { asyncHandler } from '../middleware/errorHandler';

export const categoryController = {
  createCategory: asyncHandler(async (req: Request, res: Response) => {
    const service = new CategoryService();
    const category = await service.createCategory(req.body);

    sendSuccess(res, category, 'Category created successfully', 201);
  }),

  getCategory: asyncHandler(async (req: Request, res: Response) => {
    const service = new CategoryService();
    const category = await service.getCategoryById(req.params.id);

    sendSuccess(res, category);
  }),

  getAllCategories: asyncHandler(async (req: Request, res: Response) => {
    const service = new CategoryService();
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;

    const result = await service.getAllCategories(page, pageSize);

    sendSuccess(res, result);
  }),

  updateCategory: asyncHandler(async (req: Request, res: Response) => {
    const service = new CategoryService();
    const category = await service.updateCategory(req.params.id, req.body);

    sendSuccess(res, category, 'Category updated successfully');
  }),

  deleteCategory: asyncHandler(async (req: Request, res: Response) => {
    const service = new CategoryService();
    await service.deleteCategory(req.params.id);

    sendSuccess(res, null, 'Category deleted successfully');
  }),
};
