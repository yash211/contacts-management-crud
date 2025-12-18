export type CreateContactDto = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  tags?: string[];
};

export type UpdateContactDto = Partial<CreateContactDto>;





