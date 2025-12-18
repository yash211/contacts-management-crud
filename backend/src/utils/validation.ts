import { AppError, ErrorCodes } from '../types/error.types.js';
import type { CreateContactDto, UpdateContactDto } from '../dto/contact.dto.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+[1-9]\d{1,14}$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const validateEmail = (email: string): boolean => {
  return !!email && EMAIL_REGEX.test(email);
};

export const validatePhone = (phone?: string): boolean => {
  return !phone || PHONE_REGEX.test(phone);
};

export const validateUUID = (id: string): boolean => {
  return !!id && UUID_REGEX.test(id);
};

const ensureTagsValid = (tags?: string[]): boolean => {
  if (!tags) return true;
  if (!Array.isArray(tags)) return false;
  return tags.every((tag) => typeof tag === 'string' && tag.trim().length > 0);
};

export const validateCreateContact = (data: CreateContactDto): void => {
  const errors: string[] = [];

  if (!data.firstName || data.firstName.trim().length < 2) {
    errors.push('First name is required and must be at least 2 characters');
  }

  if (!data.lastName || data.lastName.trim().length < 2) {
    errors.push('Last name is required and must be at least 2 characters');
  }

  if (!validateEmail(data.email)) {
    errors.push('A valid email is required');
  }

  if (!validatePhone(data.phone)) {
    errors.push('Phone number must be in E.164 format (e.g., +1234567890)');
  }

  if (!ensureTagsValid(data.tags)) {
    errors.push('Tags must be non-empty strings');
  }

  if (errors.length > 0) {
    throw new AppError(ErrorCodes.INVALID_INPUT, errors.join('; '), 422, errors);
  }
};

export const validateUpdateContact = (data: UpdateContactDto): void => {
  if (!data || Object.keys(data).length === 0) {
    throw new AppError(ErrorCodes.INVALID_INPUT, 'At least one field is required', 422);
  }

  if (data.email && !validateEmail(data.email)) {
    throw new AppError(ErrorCodes.INVALID_INPUT, 'Email is not valid', 422);
  }

  if (data.phone && !validatePhone(data.phone)) {
    throw new AppError(ErrorCodes.INVALID_INPUT, 'Phone number must be in E.164 format (e.g., +1234567890)', 422);
  }

  if (data.tags && !ensureTagsValid(data.tags)) {
    throw new AppError(ErrorCodes.INVALID_INPUT, 'Tags must be non-empty strings', 422);
  }
};

export const validateFullUpdateContact = (data: CreateContactDto): void => {
  validateCreateContact(data);
};

