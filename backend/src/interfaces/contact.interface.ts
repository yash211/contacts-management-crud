export type ContactResponse = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | undefined;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
};

export type PaginatedContactsResponse = {
  items: ContactResponse[];
  total: number;
  page: number;
  pageSize: number;
};





