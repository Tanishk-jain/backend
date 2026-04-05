import { Request, Response, NextFunction } from 'express';
import { ApplicationError, sendError } from '../utils/helpers';
import { QueryFailedError } from 'typeorm';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', err);

  // Handle ApplicationError
  if (err instanceof ApplicationError) {
    return sendError(res, err.message, err.statusCode);
  }

  // Handle TypeORM errors
  if (err instanceof QueryFailedError) {
    if (err.message.includes('duplicate key')) {
      return sendError(res, 'This record already exists', 409);
    }
    if (err.message.includes('foreign key constraint')) {
      return sendError(res, 'Invalid reference to related data', 400);
    }
    return sendError(res, 'Database error occurred', 500);
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    return sendError(res, err.message, 400);
  }

  // Handle unexpected errors
  sendError(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    500
  );
};

export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
