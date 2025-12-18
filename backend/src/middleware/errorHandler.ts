import { type Request, type Response, type NextFunction } from 'express';
import { AppError, ErrorCodes } from '../types/error.types.js';
import { responseHandler } from '../utils/response.js';

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
  if (err instanceof AppError) {
    responseHandler.error(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  console.error('Unexpected error:', err);
  responseHandler.error(res, 500, ErrorCodes.INTERNAL_SERVER_ERROR, 'Internal server error');
};

export const notFoundHandler = (_req: Request, res: Response): void => {
  responseHandler.error(res, 404, ErrorCodes.NOT_FOUND, 'Route not found');
};

