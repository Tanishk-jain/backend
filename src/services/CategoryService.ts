import AppDataSource from '../database/connection';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { Category } from '../database/entities/Category';
import { CreateCategoryRequest } from '../types';
import { validateCreateCategoryRequest } from '../utils/validation';

export interface CategoryResponse {
  categories: Category[];
  total: number;
  page: number;
  pageSize: number;
}

export class CategoryService {
  private categoryRepository: CategoryRepository;

  constructor() {
    this.categoryRepository = new CategoryRepository(AppDataSource);
  }

  async createCategory(data: CreateCategoryRequest): Promise<Category> {
    validateCreateCategoryRequest(data);
    return this.categoryRepository.create(data);
  }

  async getCategoryById(id: string): Promise<Category> {
    return this.categoryRepository.findById(id);
  }

  async getAllCategories(page: number = 1, pageSize: number = 10): Promise<CategoryResponse> {
    const skip = (page - 1) * pageSize;
    const [categories, total] = await this.categoryRepository.findAll(skip, pageSize);

    return {
      categories,
      total,
      page,
      pageSize,
    };
  }

  async updateCategory(id: string, data: any): Promise<Category> {
    return this.categoryRepository.update(id, data);
  }

  async deleteCategory(id: string): Promise<void> {
    return this.categoryRepository.delete(id);
  }
}
