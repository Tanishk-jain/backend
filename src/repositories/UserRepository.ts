import { Repository, DataSource } from 'typeorm';
import { User } from '../database/entities/User';
import { validateEmail, validatePassword } from '../utils/validation';
import { ConflictError, NotFoundError } from '../utils/helpers';

export class UserRepository {
  private repo: Repository<User>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(User);
  }

  async create(userData: {
    email: string;
    name: string;
    password: string;
    role: any;
  }): Promise<User> {
    const existingUser = await this.repo.findOne({
      where: { email: userData.email },
    });

    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const user = this.repo.create(userData);
    await user.hashPassword();
    return this.repo.save(user);
  }

  async findById(id: string): Promise<User> {
    const user = await this.repo.findOne({
      where: { id },
      relations: ['role', 'role.permissions'],
    });

    if (!user) {
      throw new NotFoundError('User');
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({
      where: { email },
      relations: ['role', 'role.permissions'],
    });
  }

  async findAll(skip: number = 0, take: number = 10): Promise<[User[], number]> {
    return this.repo.findAndCount({
      relations: ['role'],
      skip,
      take,
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, userData: any): Promise<User> {
    const user = await this.findById(id);
    Object.assign(user, userData);
    return this.repo.save(user);
  }

  async delete(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundError('User');
    }
  }

  async findByRole(roleId: string): Promise<User[]> {
    return this.repo.find({
      where: { role: { id: roleId } },
      relations: ['role'],
    });
  }
}
