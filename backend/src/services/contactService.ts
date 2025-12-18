import { Contact } from '../models/Contact.js';
import { AppError, ErrorCodes } from '../types/error.types.js';
import type { CreateContactDto, UpdateContactDto } from '../dto/contact.dto.js';
import type { ContactResponse, PaginatedContactsResponse } from '../interfaces/contact.interface.js';

const toResponse = (contact: InstanceType<typeof Contact>): ContactResponse => ({
  id: contact.id,
  firstName: contact.firstName,
  lastName: contact.lastName,
  email: contact.email,
  ...(contact.phone ? { phone: contact.phone } : {}),
  ...(contact.tags ? { tags: contact.tags } : {}),
  createdAt: contact.createdAt.toISOString(),
  updatedAt: contact.updatedAt.toISOString(),
});

class ContactService {
  async create(dto: CreateContactDto): Promise<ContactResponse> {
    const existingEmail = await Contact.exists({ email: dto.email.trim().toLowerCase() });
    if (existingEmail) {
      throw new AppError(ErrorCodes.CONFLICT, 'Email already exists', 409, { email: dto.email });
    }

    const contact = await Contact.create({
      ...dto,
      email: dto.email.trim().toLowerCase(),
      firstName: dto.firstName.trim(),
      lastName: dto.lastName.trim(),
      tags: dto.tags ?? [],
    });

    return toResponse(contact);
  }

  async getById(id: string): Promise<ContactResponse> {
    const contact = await Contact.findOne({ id }).exec();
    if (!contact) {
      throw new AppError(ErrorCodes.NOT_FOUND, 'Contact not found', 404, { id });
    }
    return toResponse(contact);
  }

  async getAll(
    page = 1,
    pageSize = 10,
    search?: string,
    sort: string = 'createdAt',
    order: 'asc' | 'desc' = 'desc'
  ): Promise<{ items: ContactResponse[]; total: number }> {
    const skip = (page - 1) * pageSize;
    const filter: Record<string, unknown> = {};

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Contact.countDocuments(filter);
    const items = await Contact.find(filter)
      .sort({ [sort]: order === 'asc' ? 1 : -1 })
      .skip(skip)
      .limit(pageSize)
      .exec();

    return { items: items.map(toResponse), total };
  }

  async fullUpdate(id: string, dto: CreateContactDto): Promise<ContactResponse> {
    const contact = await Contact.findOne({ id }).exec();
    if (!contact) {
      throw new AppError(ErrorCodes.NOT_FOUND, 'Contact not found', 404, { id });
    }

    //email conflict check
    const emailInUse = await Contact.findOne({ email: dto.email.trim().toLowerCase(), id: { $ne: id } });
    if (emailInUse) {
      throw new AppError(ErrorCodes.CONFLICT, 'Email already exists', 409, { email: dto.email });
    }

    contact.firstName = dto.firstName.trim();
    contact.lastName = dto.lastName.trim();
    contact.email = dto.email.trim().toLowerCase();
    contact.phone = dto.phone;
    contact.tags = dto.tags ?? [];

    await contact.save();
    return toResponse(contact);
  }

  async update(id: string, dto: UpdateContactDto): Promise<ContactResponse> {
    const contact = await Contact.findOne({ id }).exec();
    if (!contact) {
      throw new AppError(ErrorCodes.NOT_FOUND, 'Contact not found', 404, { id });
    }

    if (dto.email) {
      const emailInUse = await Contact.findOne({ email: dto.email.trim().toLowerCase(), id: { $ne: id } });
      if (emailInUse) {
        throw new AppError(ErrorCodes.CONFLICT, 'Email already exists', 409, { email: dto.email });
      }
      contact.email = dto.email.trim().toLowerCase();
    }

    if (dto.firstName) contact.firstName = dto.firstName.trim();
    if (dto.lastName) contact.lastName = dto.lastName.trim();
    if (dto.phone !== undefined) contact.phone = dto.phone;
    if (dto.tags !== undefined) contact.tags = dto.tags;

    await contact.save();
    return toResponse(contact);
  }

  async delete(id: string): Promise<void> {
    const result = await Contact.deleteOne({ id }).exec();
    if (result.deletedCount === 0) {
      throw new AppError(ErrorCodes.NOT_FOUND, 'Contact not found', 404, { id });
    }
  }
}

export const contactService = new ContactService();

