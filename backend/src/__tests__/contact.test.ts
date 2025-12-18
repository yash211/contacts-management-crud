/// <reference types="jest" />
import { contactService } from '../services/contactService.js';
import { AppError } from '../types/error.types.js';
import { Contact } from '../models/Contact.js';

jest.mock('../models/Contact');

describe('ContactService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a contact successfully', async () => {
      const mockContact = {
        id: '123',
        firstName: 'Yash',
        lastName: 'Gupta',
        email: 'yash@example.com',
        phone: '+1234567890',
        tags: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        toJSON: jest.fn().mockReturnValue({
          id: '123',
          firstName: 'Yash',
          lastName: 'Gupta',
          email: 'yash@example.com',
          phone: '+1234567890',
          tags: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }),
      };

      (Contact.exists as jest.Mock).mockResolvedValue(null);
      (Contact.create as jest.Mock).mockResolvedValue(mockContact);

      const result = await contactService.create({
        firstName: 'Yash',
        lastName: 'Gupta',
        email: 'yash@example.com',
        phone: '+1234567890',
      });

      expect(result.email).toBe('yash@example.com');
      expect(Contact.create).toHaveBeenCalled();
    });

    it('should throw error if email already exists', async () => {
      (Contact.exists as jest.Mock).mockResolvedValue({ _id: 'existing' });

      await expect(
        contactService.create({
          firstName: 'Yash',
          lastName: 'Gupta',
          email: 'existing@example.com',
        })
      ).rejects.toThrow(AppError);
    });
  });

  describe('getById', () => {
    it('should return contact if found', async () => {
      const mockContact = {
        id: '123',
        firstName: 'Yash',
        lastName: 'Gupta',
        email: 'yash@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
        toJSON: jest.fn().mockReturnValue({
          id: '123',
          firstName: 'Yash',
          lastName: 'Gupta',
          email: 'yash@example.com',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }),
      };

      (Contact.findOne as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockContact),
      });

      const result = await contactService.getById('123');
      expect(result.id).toBe('123');
    });

    it('should throw error if contact not found', async () => {
      (Contact.findOne as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(contactService.getById('123')).rejects.toThrow(AppError);
    });
  });

  describe('delete', () => {
    it('should delete contact successfully', async () => {
      (Contact.deleteOne as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue({ deletedCount: 1 }),
      });

      await expect(contactService.delete('123')).resolves.not.toThrow();
    });

    it('should throw error if contact not found', async () => {
      (Contact.deleteOne as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue({ deletedCount: 0 }),
      });

      await expect(contactService.delete('123')).rejects.toThrow(AppError);
    });
  });
});

