import 'reflect-metadata';
import dotenv from 'dotenv';
import AppDataSource from '../connection';
import { Role, RoleType } from '../entities/Role';
import { Permission, PermissionType } from '../entities/Permission';
import { Category } from '../entities/Category';
import { User, UserStatus } from '../entities/User';

dotenv.config();

const seedDatabase = async () => {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }

    console.log('Starting database seed...');

    const permissionRepository = AppDataSource.getRepository(Permission);
    const roleRepository = AppDataSource.getRepository(Role);
    const categoryRepository = AppDataSource.getRepository(Category);
    const userRepository = AppDataSource.getRepository(User);

    // Define permissions
    const permissionsData = [
      { name: PermissionType.CREATE_RECORD, description: 'Create financial records' },
      { name: PermissionType.VIEW_RECORD, description: 'View financial records' },
      { name: PermissionType.UPDATE_RECORD, description: 'Update financial records' },
      { name: PermissionType.DELETE_RECORD, description: 'Delete financial records' },
      { name: PermissionType.VIEW_ANALYTICS, description: 'View analytics and insights' },
      { name: PermissionType.VIEW_SUMMARY, description: 'View dashboard summary' },
      { name: PermissionType.MANAGE_USERS, description: 'Manage users and roles' },
      { name: PermissionType.MANAGE_ROLES, description: 'Manage roles and permissions' },
    ];

    // Create permissions
    const permissions: Permission[] = [];
    for (const permData of permissionsData) {
      let permission = await permissionRepository.findOne({
        where: { name: permData.name },
      });

      if (!permission) {
        permission = permissionRepository.create(permData);
        await permissionRepository.save(permission);
        console.log(`Created permission: ${permData.name}`);
      }

      permissions.push(permission);
    }

    // Define roles with permissions
    const rolesData = [
      {
        name: RoleType.VIEWER,
        description: 'Can only view dashboard data',
        permissionNames: [
          PermissionType.VIEW_RECORD,
          PermissionType.VIEW_SUMMARY,
          PermissionType.VIEW_ANALYTICS,
        ],
      },
      {
        name: RoleType.ANALYST,
        description: 'Can view records and access insights',
        permissionNames: [
          PermissionType.VIEW_RECORD,
          PermissionType.VIEW_SUMMARY,
          PermissionType.VIEW_ANALYTICS,
          PermissionType.CREATE_RECORD,
        ],
      },
      {
        name: RoleType.ADMIN,
        description: 'Full management access',
        permissionNames: Object.values(PermissionType),
      },
    ];

    // Create roles
    const roles: Role[] = [];
    for (const roleData of rolesData) {
      let role = await roleRepository.findOne({
        where: { name: roleData.name },
      });

      if (!role) {
        const rolePermissions = permissions.filter((p) =>
          roleData.permissionNames.includes(p.name)
        );

        role = roleRepository.create({
          name: roleData.name,
          description: roleData.description,
          permissions: rolePermissions,
        });
        await roleRepository.save(role);
        console.log(`Created role: ${roleData.name}`);
      }

      roles.push(role);
    }

    // Create default categories
    const categoriesData = [
      { name: 'Salary', description: 'Salary income', color: '#4CAF50' },
      { name: 'Freelance', description: 'Freelance work income', color: '#2196F3' },
      { name: 'Investments', description: 'Investment returns', color: '#FF9800' },
      { name: 'Groceries', description: 'Grocery shopping', color: '#9C27B0' },
      { name: 'Utilities', description: 'Electricity, water, gas', color: '#F44336' },
      { name: 'Entertainment', description: 'Movies, games, dining', color: '#00BCD4' },
      { name: 'Transportation', description: 'Gas, public transport, maintenance', color: '#795548' },
      { name: 'Healthcare', description: 'Medical expenses', color: '#E91E63' },
      { name: 'Education', description: 'Books, courses, tuition', color: '#3F51B5' },
      { name: 'Other', description: 'Miscellaneous expenses', color: '#BDBDBD' },
    ];

    for (const catData of categoriesData) {
      const existingCategory = await categoryRepository.findOne({
        where: { name: catData.name },
      });

      if (!existingCategory) {
        const category = categoryRepository.create(catData);
        await categoryRepository.save(category);
        console.log(`Created category: ${catData.name}`);
      }
    }

    // Create demo users
    const adminRole = roles.find((r) => r.name === RoleType.ADMIN);
    const analystRole = roles.find((r) => r.name === RoleType.ANALYST);
    const viewerRole = roles.find((r) => r.name === RoleType.VIEWER);

    const demoUsers = [
      {
        email: 'admin@example.com',
        name: 'Admin User',
        password: 'AdminPass123',
        role: adminRole,
        status: UserStatus.ACTIVE,
      },
      {
        email: 'analyst@example.com',
        name: 'Analyst User',
        password: 'AnalystPass123',
        role: analystRole,
        status: UserStatus.ACTIVE,
      },
      {
        email: 'viewer@example.com',
        name: 'Viewer User',
        password: 'ViewerPass123',
        role: viewerRole,
        status: UserStatus.ACTIVE,
      },
    ];

    for (const userData of demoUsers) {
      const existingUser = await userRepository.findOne({
        where: { email: userData.email },
      });

      if (!existingUser) {
        const user = userRepository.create(userData);
        await user.hashPassword();
        await userRepository.save(user);
        console.log(`Created user: ${userData.email}`);
      }
    }

    console.log('Database seed completed successfully!');
    console.log('\nDemo Users Created:');
    console.log('- Email: admin@example.com, Password: AdminPass123, Role: Admin');
    console.log('- Email: analyst@example.com, Password: AnalystPass123, Role: Analyst');
    console.log('- Email: viewer@example.com, Password: ViewerPass123, Role: Viewer');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
