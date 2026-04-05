import AppDataSource from '../database/connection';
import { FinancialRecordRepository, RecordFilters } from '../repositories/FinancialRecordRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { FinancialRecord, RecordType } from '../database/entities/FinancialRecord';
import { CreateFinancialRecordRequest, UpdateFinancialRecordRequest } from '../types';
import { validateCreateFinancialRecordRequest } from '../utils/validation';
import { NotFoundError } from '../utils/helpers';
import { User } from '../database/entities/User';

export interface RecordResponse {
  records: FinancialRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export class FinancialRecordService {
  private recordRepository: FinancialRecordRepository;
  private categoryRepository: CategoryRepository;

  constructor() {
    this.recordRepository = new FinancialRecordRepository(AppDataSource);
    this.categoryRepository = new CategoryRepository(AppDataSource);
  }

  async createRecord(
    data: CreateFinancialRecordRequest,
    createdBy: any
  ): Promise<FinancialRecord> {
    validateCreateFinancialRecordRequest(data);

    await this.categoryRepository.findById(data.categoryId);

    const record = await this.recordRepository.create({
      amount: data.amount,
      type: data.type as RecordType,
      categoryId: data.categoryId,
      date: new Date(data.date),
      description: data.description,
      createdBy,
    });

    return record;
  }

  async getRecordById(id: string): Promise<FinancialRecord> {
    return this.recordRepository.findById(id);
  }

  async getAllRecords(
    filters: RecordFilters = {},
    page: number = 1,
    pageSize: number = 10
  ): Promise<RecordResponse> {
    filters.isDeleted = false; // Don't return deleted records by default
    const skip = (page - 1) * pageSize;
    const [records, total] = await this.recordRepository.findAll(filters, skip, pageSize);

    return {
      records,
      total,
      page,
      pageSize,
    };
  }

  async updateRecord(
    id: string,
    data: UpdateFinancialRecordRequest
  ): Promise<FinancialRecord> {
    const record = await this.getRecordById(id);

    if (data.categoryId) {
      await this.categoryRepository.findById(data.categoryId);
      data.categoryId = undefined; // Remove categoryId from update data
    }

    if (data.date) {
      data.date = new Date(data.date);
    }

    return this.recordRepository.update(id, data);
  }

  async deleteRecord(id: string, hardDelete: boolean = false): Promise<void> {
    if (hardDelete) {
      await this.recordRepository.hardDelete(id);
    } else {
      await this.recordRepository.softDelete(id);
    }
  }

  async getRecordsByCategory(categoryId: string): Promise<FinancialRecord[]> {
    return this.recordRepository.getRecordsByCategory(categoryId);
  }

  async getRecentRecords(limit: number = 10): Promise<FinancialRecord[]> {
    return this.recordRepository.getRecentRecords(limit);
  }
}
