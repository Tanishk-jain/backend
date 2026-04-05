import { Repository, DataSource } from 'typeorm';
import { Role, RoleType } from '../database/entities/Role';
import { Permission, PermissionType } from '../database/entities/Permission';
import { ConflictError, NotFoundError } from '../utils/helpers';

export class RoleRepository {
  private repo: Repository<Role>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(Role);
  }

  async create(roleData: {
    name: RoleType;
    description?: string;
  }): Promise<Role> {
    const existingRole = await this.repo.findOne({
      where: { name: roleData.name },
    });

    if (existingRole) {
      throw new ConflictError('Role already exists');
    }

    const role = this.repo.create(roleData);
    return this.repo.save(role);
  }

  async findById(id: string): Promise<Role> {
    const role = await this.repo.findOne({
      where: { id },
      relations: ['permissions'],
    });

    if (!role) {
      throw new NotFoundError('Role');
    }

    return role;
  }

  async findByName(name: RoleType): Promise<Role | null> {
    return this.repo.findOne({
      where: { name },
      relations: ['permissions'],
    });
  }

  async findAll(): Promise<Role[]> {
    return this.repo.find({
      relations: ['permissions'],
      order: { createdAt: 'DESC' },
    });
  }

  async addPermissions(roleId: string, permissionIds: string[]): Promise<void> {
    const role = await this.findById(roleId);
    // Implementation depends on how you manage the relationship
    await this.repo.save(role);
  }
}

export class PermissionRepository {
  private repo: Repository<Permission>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(Permission);
  }

  async create(permissionData: {
    name: PermissionType;
    description?: string;
  }): Promise<Permission> {
    const permission = this.repo.create(permissionData);
    return this.repo.save(permission);
  }

  async findById(id: string): Promise<Permission> {
    const permission = await this.repo.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundError('Permission');
    }

    return permission;
  }

  async findAll(): Promise<Permission[]> {
    return this.repo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findByName(name: PermissionType): Promise<Permission | null> {
    return this.repo.findOne({
      where: { name },
    });
  }
}
