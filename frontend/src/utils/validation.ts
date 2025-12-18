import type { ContactFormErrors, CreateContactRequest } from '../types/contact';

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePhone(phone: string): boolean {
  if (!phone) return true;
  const phoneRegex = /^\+[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.trim());
}

export function validateContact(contact: Partial<CreateContactRequest>): ContactFormErrors {
  const errors: ContactFormErrors = {};

  // First name validation
  if (!contact.firstName || contact.firstName.trim().length === 0) {
    errors.firstName = 'First name is required';
  } else if (contact.firstName.trim().length < 2) {
    errors.firstName = 'First name must be at least 2 characters';
  } else if (contact.firstName.trim().length > 50) {
    errors.firstName = 'First name must be at most 50 characters';
  }

  // Last name validation
  if (!contact.lastName || contact.lastName.trim().length === 0) {
    errors.lastName = 'Last name is required';
  } else if (contact.lastName.trim().length < 2) {
    errors.lastName = 'Last name must be at least 2 characters';
  } else if (contact.lastName.trim().length > 50) {
    errors.lastName = 'Last name must be at most 50 characters';
  }

  // Email validation
  if (!contact.email || contact.email.trim().length === 0) {
    errors.email = 'Email is required';
  } else if (!validateEmail(contact.email.trim())) {
    errors.email = 'Please enter a valid email address';
  }

  // Phone validation
  if (contact.phone && contact.phone.trim().length > 0) {
    if (!validatePhone(contact.phone.trim())) {
      errors.phone = 'Phone must be in E.164 format (e.g., +1234567890)';
    }
  }

  // Tags validation
  if (contact.tags && contact.tags.length > 0) {
    const hasEmptyTag = contact.tags.some(tag => !tag || tag.trim().length === 0);
    if (hasEmptyTag) {
      errors.tags = 'Tags cannot be empty';
    }
  }

  return errors;
}

export function hasValidationErrors(errors: ContactFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

