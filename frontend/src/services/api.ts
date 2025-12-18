import type {
  Contact,
  CreateContactRequest,
  UpdateContactRequest,
  ListContactsParams,
  PaginatedResponse,
  ApiSuccessResponse,
  ApiErrorResponse,
} from '../types/contact';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

class ApiError extends Error {
  code: string;
  details?: string[] | Record<string, any>;

  constructor(code: string, message: string, details?: string[] | Record<string, any>) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiErrorResponse = await response.json().catch(() => ({
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred',
    }));
    throw new ApiError(error.code, error.message, error.details);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const jsonData = await response.json();
  
  
  if (jsonData && typeof jsonData === 'object' && 'items' in jsonData) {
    return jsonData as T;
  }
  
  
  if (jsonData && typeof jsonData === 'object' && 'data' in jsonData) {
    const data: ApiSuccessResponse<T> = jsonData;
    return data.data;
  }
  
  return jsonData as T;
}

export const contactsAPI = {
  async list(params?: ListContactsParams): Promise<PaginatedResponse<Contact>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params?.q) queryParams.append('q', params.q);
    if (params?.sort) queryParams.append('sort', params.sort);
    if (params?.order) queryParams.append('order', params.order);

    const url = `${API_BASE_URL}/contacts${queryParams.toString() ? `?${queryParams}` : ''}`;
    const response = await fetch(url);
    return handleResponse<PaginatedResponse<Contact>>(response);
  },

  async getById(id: string): Promise<Contact> {
    const response = await fetch(`${API_BASE_URL}/contacts/${id}`);
    return handleResponse<Contact>(response);
  },

  async create(contact: CreateContactRequest): Promise<Contact> {
    const response = await fetch(`${API_BASE_URL}/contacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(contact),
    });
    return handleResponse<Contact>(response);
  },

  async update(id: string, contact: CreateContactRequest): Promise<Contact> {
    const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(contact),
    });
    return handleResponse<Contact>(response);
  },

  async patch(id: string, updates: UpdateContactRequest): Promise<Contact> {
    const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    return handleResponse<Contact>(response);
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(response);
  },
};

export { ApiError };

