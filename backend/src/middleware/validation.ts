import { type Request, type Response, type NextFunction } from 'express';
import { AppError } from '../types/error.types.js';
import {
  validateCreateContact,
  validateUpdateContact,
  validateFullUpdateContact,
  validateUUID,
} from '../utils/validation.js';

const handleValidation = (fn: () => void, res: Response, next: NextFunction): void => {
  try {
    fn();
    next();
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      });
      return;
    }
    next(error);
  }
};

export const validateCreateContactMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  handleValidation(() => validateCreateContact(req.body), res, next);
};

export const validateUpdateContactMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  handleValidation(() => validateUpdateContact(req.body), res, next);
};

export const validateFullUpdateContactMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  handleValidation(() => validateFullUpdateContact(req.body), res, next);
};

export const validateIdParamMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  handleValidation(() => {
    const id = req.params.id;
    if (!id || !validateUUID(id)) {
      throw new AppError('INVALID_INPUT', 'Invalid contact ID format. Expected UUID format.', 400, {
        id: id,
      });
    }
  }, res, next);
};

