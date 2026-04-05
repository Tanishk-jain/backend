import { Repository, DataSource } from 'typeorm';
import { FinancialRecord, RecordType } from '../database/entities/FinancialRecord';
import { NotFoundError } from '../utils/helpers';

export interface RecordFilters {
  type?: RecordType;
  categoryId?: string;
  startDate?: Date;
  endDate?: Date;
  isDeleted?: boolean;
}

export class FinancialRecordRepository {
  private repo: Repository<FinancialRecord>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(FinancialRecord);
  }

  async create(recordData: {
    amount: number;
    type: RecordType;
    categoryId: string;
    date: Date;
    description?: string;
    createdBy: any;
  }): Promise<FinancialRecord> {
    const record = this.repo.create({
      ...recordData,
      category: { id: recordData.categoryId },
    });
    return this.repo.save(record);
  }

  async findById(id: string): Promise<FinancialRecord> {
    const record = await this.repo.findOne({
      where: { id },
      relations: ['category', 'createdBy'],
    });

    if (!record) {
      throw new NotFoundError('Financial Record');
    }

    return record;
  }

  async findAll(
    filters: RecordFilters = {},
    skip: number = 0,
    take: number = 10
  ): Promise<[FinancialRecord[], number]> {
    const query = this.repo.createQueryBuilder('record');

    query.leftJoinAndSelect('record.category', 'category');
    query.leftJoinAndSelect('record.createdBy', 'createdBy');

    // Apply filters
    if (filters.type) {
      query.andWhere('record.type = :type', { type: filters.type });
    }

    if (filters.categoryId) {
      query.andWhere('record.category_id = :categoryId', { categoryId: filters.categoryId });
    }

    if (filters.startDate && filters.endDate) {
      query.andWhere('record.date BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    } else if (filters.startDate) {
      query.andWhere('record.date >= :startDate', { startDate: filters.startDate });
    } else if (filters.endDate) {
      query.andWhere('record.date <= :endDate', { endDate: filters.endDate });
    }

    if (filters.isDeleted !== undefined) {
      query.andWhere('record.isDeleted = :isDeleted', { isDeleted: filters.isDeleted });
    } else {
      // By default, exclude soft deleted records
      query.andWhere('record.isDeleted = false');
    }

    query.orderBy('record.date', 'DESC');
    query.skip(skip).take(take);

    return query.getManyAndCount();
  }

  async update(id: string, recordData: any): Promise<FinancialRecord> {
    const record = await this.findById(id);
    Object.assign(record, recordData);
    return this.repo.save(record);
  }

  async softDelete(id: string): Promise<void> {
    const record = await this.findById(id);
    record.isDeleted = true;
    await this.repo.save(record);
  }

  async hardDelete(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundError('Financial Record');
    }
  }

  async getRecordsByCategory(categoryId: string): Promise<FinancialRecord[]> {
    return this.repo.find({
      where: { category: { id: categoryId }, isDeleted: false },
      relations: ['category'],
    });
  }

  async getRecentRecords(limit: number = 10): Promise<FinancialRecord[]> {
    return this.repo.find({
      where: { isDeleted: false },
      relations: ['category', 'createdBy'],
      order: { date: 'DESC' },
      take: limit,
    });
  }
}
