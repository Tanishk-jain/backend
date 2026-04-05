import { Repository, DataSource } from 'typeorm';
import { Category } from '../database/entities/Category';
import { ConflictError, NotFoundError } from '../utils/helpers';

export class CategoryRepository {
  private repo: Repository<Category>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(Category);
  }

  async create(categoryData: {
    name: string;
    description?: string;
    color?: string;
  }): Promise<Category> {
    const existingCategory = await this.repo.findOne({
      where: { name: categoryData.name },
    });

    if (existingCategory) {
      throw new ConflictError('Category with this name already exists');
    }

    const category = this.repo.create(categoryData);
    return this.repo.save(category);
  }

  async findById(id: string): Promise<Category> {
    const category = await this.repo.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundError('Category');
    }

    return category;
  }

  async findAll(skip: number = 0, take: number = 10): Promise<[Category[], number]> {
    return this.repo.findAndCount({
      skip,
      take,
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, categoryData: any): Promise<Category> {
    const category = await this.findById(id);
    Object.assign(category, categoryData);
    return this.repo.save(category);
  }

  async delete(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundError('Category');
    }
  }
}
