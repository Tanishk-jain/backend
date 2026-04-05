import { User } from '../database/entities/User';
import { Role } from '../database/entities/Role';
import { FinancialRecord } from '../database/entities/FinancialRecord';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  status: string;
  role: Role;
  permissions: string[];
}

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  roleId: string;
}

export interface UpdateUserRequest {
  name?: string;
  status?: string;
  roleId?: string;
  role?: any;
}

export interface CreateFinancialRecordRequest {
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  date: Date;
  description?: string;
}

export interface UpdateFinancialRecordRequest {
  amount?: number;
  type?: 'income' | 'expense';
  categoryId?: string;
  date?: Date;
  description?: string;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  color?: string;
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  categoryStats: CategoryStat[];
  recentActivity: FinancialRecord[];
  monthlyTrend: MonthlyTrend[];
}

export interface CategoryStat {
  categoryId: string;
  categoryName: string;
  total: number;
  count: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
  balance: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
