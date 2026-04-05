import { Request, Response } from 'express';
import { FinancialRecordService } from '../services/FinancialRecordService';
import { sendSuccess, sendError } from '../utils/helpers';
import { asyncHandler } from '../middleware/errorHandler';

export const recordController = {
  createRecord: asyncHandler(async (req: Request, res: Response) => {
    const service = new FinancialRecordService();
    const record = await service.createRecord(req.body, req.user!);

    sendSuccess(res, record, 'Financial record created successfully', 201);
  }),

  getRecord: asyncHandler(async (req: Request, res: Response) => {
    const service = new FinancialRecordService();
    const record = await service.getRecordById(req.params.id);

    sendSuccess(res, record);
  }),

  getAllRecords: asyncHandler(async (req: Request, res: Response) => {
    const service = new FinancialRecordService();
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;

    // Build filters from query parameters
    const filters: any = {};
    if (req.query.type) {
      filters.type = req.query.type;
    }
    if (req.query.categoryId) {
      filters.categoryId = req.query.categoryId;
    }
    if (req.query.startDate) {
      filters.startDate = new Date(req.query.startDate as string);
    }
    if (req.query.endDate) {
      filters.endDate = new Date(req.query.endDate as string);
    }

    const result = await service.getAllRecords(filters, page, pageSize);

    sendSuccess(res, result);
  }),

  updateRecord: asyncHandler(async (req: Request, res: Response) => {
    const service = new FinancialRecordService();
    const record = await service.updateRecord(req.params.id, req.body);

    sendSuccess(res, record, 'Financial record updated successfully');
  }),

  deleteRecord: asyncHandler(async (req: Request, res: Response) => {
    const service = new FinancialRecordService();
    const hardDelete = req.query.hard === 'true';

    await service.deleteRecord(req.params.id, hardDelete);

    sendSuccess(res, null, 'Financial record deleted successfully');
  }),

  getRecentRecords: asyncHandler(async (req: Request, res: Response) => {
    const service = new FinancialRecordService();
    const limit = parseInt(req.query.limit as string) || 10;

    const records = await service.getRecentRecords(limit);

    sendSuccess(res, records);
  }),
};
