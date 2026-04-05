import AppDataSource from '../database/connection';
import { UserRepository } from '../repositories/UserRepository';
import { RoleRepository, PermissionRepository } from '../repositories/RoleRepository';
import { User, UserStatus } from '../database/entities/User';
import { CreateUserRequest, UpdateUserRequest } from '../types';
import { validateCreateUserRequest } from '../utils/validation';
import { NotFoundError, ForbiddenError } from '../utils/helpers';

export class UserService {
  private userRepository: UserRepository;
  private roleRepository: RoleRepository;

  constructor() {
    this.userRepository = new UserRepository(AppDataSource);
    this.roleRepository = new RoleRepository(AppDataSource);
  }

  async createUser(data: CreateUserRequest): Promise<User> {
    validateCreateUserRequest(data);

    const role = await this.roleRepository.findById(data.roleId);

    const user = await this.userRepository.create({
      email: data.email,
      name: data.name,
      password: data.password,
      role,
    });

    return user;
  }

  async getUserById(id: string): Promise<User> {
    return this.userRepository.findById(id);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  async getAllUsers(page: number = 1, pageSize: number = 10): Promise<{
    users: User[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const skip = (page - 1) * pageSize;
    const [users, total] = await this.userRepository.findAll(skip, pageSize);

    return {
      users,
      total,
      page,
      pageSize,
    };
  }

  async updateUser(id: string, data: UpdateUserRequest): Promise<User> {
    const user = await this.getUserById(id);

    if (data.roleId) {
      const role = await this.roleRepository.findById(data.roleId);
      data = { ...data, roleId: undefined };
      return this.userRepository.update(id, { ...data, role });
    }

    return this.userRepository.update(id, data);
  }

  async deleteUser(id: string): Promise<void> {
    await this.userRepository.delete(id);
  }

  async changeUserStatus(id: string, status: UserStatus): Promise<User> {
    return this.userRepository.update(id, { status });
  }

  async getUsersByRole(roleId: string): Promise<User[]> {
    return this.userRepository.findByRole(roleId);
  }

  async authenticateUser(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);

    if (!user) {
      return null;
    }

    const passwordMatch = await user.validatePassword(password);

    if (!passwordMatch) {
      return null;
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenError('User account is not active');
    }

    return user;
  }
}
