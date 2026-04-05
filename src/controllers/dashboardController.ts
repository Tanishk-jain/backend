import { Request, Response } from 'express';
import { DashboardService } from '../services/DashboardService';
import { sendSuccess, sendError } from '../utils/helpers';
import { asyncHandler } from '../middleware/errorHandler';

export const dashboardController = {
  getSummary: asyncHandler(async (req: Request, res: Response) => {
    const service = new DashboardService();
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    const summary = await service.getSummary(startDate, endDate);

    sendSuccess(res, summary);
  }),

  getCategoryBreakdown: asyncHandler(async (req: Request, res: Response) => {
    const service = new DashboardService();
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    const breakdown = await service.getCategoryBreakdown(startDate, endDate);

    sendSuccess(res, breakdown);
  }),

  getMonthlyBalance: asyncHandler(async (req: Request, res: Response) => {
    const service = new DashboardService();
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    const monthlyBalance = await service.getMonthlyBalance(startDate, endDate);

    sendSuccess(res, monthlyBalance);
  }),
};
