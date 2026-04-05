import { ValidationError } from './helpers';

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

export const validateDecimal = (value: any, min: number = 0): boolean => {
  const num = parseFloat(value);
  return !isNaN(num) && num >= min;
};

export const validateDate = (date: any): boolean => {
  const d = new Date(date);
  return d instanceof Date && !isNaN(d.getTime());
};

export const validateUUID = (uuid: string): boolean => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

export const validateCreateUserRequest = (data: any): void => {
  if (!data.email || !validateEmail(data.email)) {
    throw new ValidationError('Invalid email address');
  }
  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    throw new ValidationError('Name is required and must be a non-empty string');
  }
  if (!data.password || !validatePassword(data.password)) {
    throw new ValidationError(
      'Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, and one number'
    );
  }
  if (!data.roleId || !validateUUID(data.roleId)) {
    throw new ValidationError('Valid roleId is required');
  }
};

export const validateCreateFinancialRecordRequest = (data: any): void => {
  if (!validateDecimal(data.amount, 0.01)) {
    throw new ValidationError('Amount must be a positive number');
  }
  if (!data.type || !['income', 'expense'].includes(data.type)) {
    throw new ValidationError("Type must be 'income' or 'expense'");
  }
  if (!data.categoryId || !validateUUID(data.categoryId)) {
    throw new ValidationError('Valid categoryId is required');
  }
  if (!validateDate(data.date)) {
    throw new ValidationError('Valid date is required');
  }
};

export const validateCreateCategoryRequest = (data: any): void => {
  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    throw new ValidationError('Category name is required');
  }
  if (data.color && !/^#[0-9A-F]{6}$/i.test(data.color)) {
    throw new ValidationError('Color must be a valid hex color code');
  }
};
