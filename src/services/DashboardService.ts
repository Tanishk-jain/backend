import AppDataSource from '../database/connection';
import { FinancialRecord, RecordType } from '../database/entities/FinancialRecord';
import { DashboardSummary, CategoryStat, MonthlyTrend } from '../types';

export class DashboardService {
  async getSummary(startDate?: Date, endDate?: Date): Promise<DashboardSummary> {
    const recordRepository = AppDataSource.getRepository(FinancialRecord);

    // Default to last 12 months if no dates specified
    if (!endDate) {
      endDate = new Date();
    }

    if (!startDate) {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 12);
    }

    // Get all financial records in date range using query builder
    const query = recordRepository.createQueryBuilder('record');
    query.leftJoinAndSelect('record.category', 'category');
    query.andWhere('record.date >= :startDate', { startDate });
    query.andWhere('record.date <= :endDate', { endDate });
    query.andWhere('record.isDeleted = false');
    query.orderBy('record.date', 'DESC');

    const records = await query.getMany();

    // Calculate totals
    let totalIncome = 0;
    let totalExpenses = 0;

    const categoryMap = new Map<string, CategoryStat>();

    records.forEach((record) => {
      const amount = parseFloat(record.amount.toString());

      if (record.type === RecordType.INCOME) {
        totalIncome += amount;
      } else {
        totalExpenses += amount;
      }

      // Build category stats
      const categoryId = record.category.id;
      const categoryName = record.category.name;

      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          categoryId,
          categoryName,
          total: 0,
          count: 0,
        });
      }

      const stat = categoryMap.get(categoryId)!;
      stat.total += amount;
      stat.count += 1;
    });

    const categoryStats = Array.from(categoryMap.values());
    const netBalance = totalIncome - totalExpenses;

    // Calculate monthly trends
    const monthlyTrends = this.calculateMonthlyTrends(records, startDate, endDate);

    // Get recent activity
    const recentActivity = records.slice(0, 10);

    return {
      totalIncome,
      totalExpenses,
      netBalance,
      categoryStats,
      recentActivity,
      monthlyTrend: monthlyTrends,
    };
  }

  async getCategoryBreakdown(startDate?: Date, endDate?: Date): Promise<CategoryStat[]> {
    const recordRepository = AppDataSource.getRepository(FinancialRecord);

    if (!endDate) {
      endDate = new Date();
    }

    if (!startDate) {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 12);
    }

    const query = recordRepository.createQueryBuilder('record');
    query.leftJoinAndSelect('record.category', 'category');
    query.andWhere('record.date >= :startDate', { startDate });
    query.andWhere('record.date <= :endDate', { endDate });
    query.andWhere('record.isDeleted = false');

    const records = await query.getMany();

    const categoryMap = new Map<string, CategoryStat>();

    records.forEach((record) => {
      const amount = parseFloat(record.amount.toString());
      const categoryId = record.category.id;
      const categoryName = record.category.name;

      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          categoryId,
          categoryName,
          total: 0,
          count: 0,
        });
      }

      const stat = categoryMap.get(categoryId)!;
      stat.total += amount;
      stat.count += 1;
    });

    return Array.from(categoryMap.values()).sort((a, b) => b.total - a.total);
  }

  async getMonthlyBalance(startDate?: Date, endDate?: Date): Promise<MonthlyTrend[]> {
    const recordRepository = AppDataSource.getRepository(FinancialRecord);

    if (!endDate) {
      endDate = new Date();
    }

    if (!startDate) {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 12);
    }

    const query = recordRepository.createQueryBuilder('record');
    query.andWhere('record.date >= :startDate', { startDate });
    query.andWhere('record.date <= :endDate', { endDate });
    query.andWhere('record.isDeleted = false');
    query.orderBy('record.date', 'ASC');

    const records = await query.getMany();

    return this.calculateMonthlyTrends(records, startDate, endDate);
  }

  private calculateMonthlyTrends(
    records: FinancialRecord[],
    startDate: Date,
    endDate: Date
  ): MonthlyTrend[] {
    const monthMap = new Map<string, MonthlyTrend>();

    // Initialize months in range
    const current = new Date(startDate);
    while (current <= endDate) {
      const monthKey = this.getMonthKey(current);
      monthMap.set(monthKey, {
        month: monthKey,
        income: 0,
        expenses: 0,
        balance: 0,
      });
      current.setMonth(current.getMonth() + 1);
    }

    // Aggregate records by month
    records.forEach((record) => {
      const monthKey = this.getMonthKey(record.date);
      const trend = monthMap.get(monthKey);

      if (trend) {
        const amount = parseFloat(record.amount.toString());
        if (record.type === RecordType.INCOME) {
          trend.income += amount;
        } else {
          trend.expenses += amount;
        }
        trend.balance = trend.income - trend.expenses;
      }
    });

    return Array.from(monthMap.values());
  }

  private getMonthKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }
}
