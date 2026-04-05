import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { Role } from './Role';

export enum PermissionType {
  // Records permissions
  CREATE_RECORD = 'create_record',
  VIEW_RECORD = 'view_record',
  UPDATE_RECORD = 'update_record',
  DELETE_RECORD = 'delete_record',
  
  // Analytics permissions
  VIEW_ANALYTICS = 'view_analytics',
  VIEW_SUMMARY = 'view_summary',
  
  // User management permissions
  MANAGE_USERS = 'manage_users',
  MANAGE_ROLES = 'manage_roles',
}

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true })
  name: PermissionType;

  @Column({ type: 'text', nullable: true })
  description: string;

  @ManyToMany(() => Role, (role) => role.permissions)
  roles: Role[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
