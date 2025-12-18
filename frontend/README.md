# Contacts Manager - Frontend API Documentation

This document provides comprehensive API documentation for integrating with the Contacts Manager backend API.

## Base URL

```
http://localhost:3000/api
```

**Note:** In production, replace `localhost:3000` with your actual backend server URL.

## Table of Contents

- [Contact Data Model](#contact-data-model)
- [API Endpoints](#api-endpoints)
  - [List Contacts](#1-list-contacts)
  - [Get Contact by ID](#2-get-contact-by-id)
  - [Create Contact](#3-create-contact)
  - [Update Contact (Full)](#4-update-contact-full)
  - [Update Contact (Partial)](#5-update-contact-partial)
  - [Delete Contact](#6-delete-contact)
- [Error Handling](#error-handling)
- [TypeScript Types](#typescript-types)
- [Usage Examples](#usage-examples)

---

## Contact Data Model

### Contact Object

```typescript
interface Contact {
  id: string;                    // UUID
  firstName: string;             // Required, 2-50 characters
  lastName: string;              // Required, 2-50 characters
  email: string;                // Required, valid email format, unique
  phone?: string;                // Optional, E.164 format (+[1-9]\d{1,14})
  tags?: string[];               // Optional, array of non-empty strings
  createdAt: string;            // ISO 8601 timestamp
  updatedAt: string;            // ISO 8601 timestamp
}
```

### Validation Rules

| Field | Required | Type | Constraints |
|-------|----------|------|-------------|
| `firstName` | ✅ Yes | string | 2-50 characters |
| `lastName` | ✅ Yes | string | 2-50 characters |
| `email` | ✅ Yes | string | Valid email format, unique |
| `phone` | ❌ No | string | E.164 format (`+[1-9]\d{1,14}`) |
| `tags` | ❌ No | string[] | Array of non-empty strings |

---

## API Endpoints

### 1. List Contacts

Retrieve a paginated list of contacts with search, sorting, and filtering capabilities.

**Endpoint:** `GET /api/contacts`

#### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `page` | number | No | `1` | Page number (1-based, minimum: 1) |
| `pageSize` | number | No | `10` | Number of items per page (1-100) |
| `q` | string | No | - | Search query (searches firstName, lastName, email) |
| `sort` | string | No | `createdAt` | Sort field: `firstName`, `lastName`, `email`, `createdAt`, `updatedAt` |
| `order` | string | No | `desc` | Sort order: `asc` or `desc` |

#### Request Example

```typescript
const response = await fetch('http://localhost:3000/api/contacts?page=1&pageSize=10&q=john&sort=firstName&order=asc');
const data = await response.json();
```

#### Success Response (200 OK)

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "86c5340a-00e8-4b0c-86fa-b3004c8de7a9",
        "firstName": "Yash",
        "lastName": "Gupta",
        "email": "john.doe@example.com",
        "phone": "+1234567890",
        "tags": ["work", "friend"],
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "page": 1,
    "pageSize": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

#### Error Responses

- **400 Bad Request** - Invalid query parameters
- **500 Internal Server Error** - Server error

---

### 2. Get Contact by ID

Retrieve a single contact by its UUID.

**Endpoint:** `GET /api/contacts/:id`

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string (UUID) | Yes | Contact UUID |

#### Request Example

```typescript
const id = '86c5340a-00e8-4b0c-86fa-b3004c8de7a9';
const response = await fetch(`http://localhost:3000/api/contacts/${id}`);
const data = await response.json();
```

#### Success Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": "86c5340a-00e8-4b0c-86fa-b3004c8de7a9",
    "firstName": "Yash",
    "lastName": "Gupta",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "tags": ["work", "friend"],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Contact retrieved successfully"
}
```

#### Error Responses

- **400 Bad Request** - Invalid ID format
- **404 Not Found** - Contact not found
- **500 Internal Server Error** - Server error

---

### 3. Create Contact

Create a new contact.

**Endpoint:** `POST /api/contacts`

#### Request Body

```typescript
{
  firstName: string;    // Required, 2-50 characters
  lastName: string;     // Required, 2-50 characters
  email: string;        // Required, valid email format, unique
  phone?: string;       // Optional, E.164 format
  tags?: string[];      // Optional, array of non-empty strings
}
```

#### Request Example

```typescript
const response = await fetch('http://localhost:3000/api/contacts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    firstName: 'Yash',
    lastName: 'Gupta',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    tags: ['work', 'friend']
  })
});
const data = await response.json();
```

#### Success Response (201 Created)

```json
{
  "success": true,
  "data": {
    "id": "86c5340a-00e8-4b0c-86fa-b3004c8de7a9",
    "firstName": "Yash",
    "lastName": "Gupta",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "tags": ["work", "friend"],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Contact created successfully"
}
```

#### Error Responses

- **400 Bad Request** - Invalid input
- **422 Unprocessable Entity** - Validation failed
- **409 Conflict** - Duplicate email
- **500 Internal Server Error** - Server error

---

### 4. Update Contact (Full)

Perform a full update of a contact. **All required fields must be provided**.

**Endpoint:** `PUT /api/contacts/:id`

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string (UUID) | Yes | Contact UUID |

#### Request Body

```typescript
{
  firstName: string;    // Required
  lastName: string;     // Required
  email: string;        // Required, valid email format, unique
  phone?: string;       // Optional, E.164 format
  tags?: string[];      // Optional, array of non-empty strings
}
```

#### Request Example

```typescript
const id = '86c5340a-00e8-4b0c-86fa-b3004c8de7a9';
const response = await fetch(`http://localhost:3000/api/contacts/${id}`, {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    phone: '+1987654321',
    tags: ['personal']
  })
});
const data = await response.json();
```

#### Success Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": "86c5340a-00e8-4b0c-86fa-b3004c8de7a9",
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane.smith@example.com",
    "phone": "+1987654321",
    "tags": ["personal"],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:45:00.000Z"
  },
  "message": "Contact updated successfully"
}
```

#### Error Responses

- **400 Bad Request** - Invalid ID format or input
- **404 Not Found** - Contact not found
- **409 Conflict** - Duplicate email
- **422 Unprocessable Entity** - Validation failed or missing required fields
- **500 Internal Server Error** - Server error

---

### 5. Update Contact (Partial)

Perform a partial update of a contact. **At least one field must be provided**.

**Endpoint:** `PATCH /api/contacts/:id`

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string (UUID) | Yes | Contact UUID |

#### Request Body

At least one field must be provided. All fields are optional:

```typescript
{
  firstName?: string;   // Optional
  lastName?: string;     // Optional
  email?: string;        // Optional, valid email format, unique
  phone?: string;        // Optional, E.164 format
  tags?: string[];       // Optional, array of non-empty strings
}
```

#### Request Example

```typescript
const id = '86c5340a-00e8-4b0c-86fa-b3004c8de7a9';
const response = await fetch(`http://localhost:3000/api/contacts/${id}`, {
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    firstName: 'Jane',
    phone: '+1987654321'
  })
});
const data = await response.json();
```

#### Success Response (200 OK)

```json
{
  "success": true,
  "data": {
    "id": "86c5340a-00e8-4b0c-86fa-b3004c8de7a9",
    "firstName": "Jane",
    "lastName": "Gupta",
    "email": "john.doe@example.com",
    "phone": "+1987654321",
    "tags": ["work", "friend"],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T12:00:00.000Z"
  },
  "message": "Contact updated successfully"
}
```

#### Error Responses

- **400 Bad Request** - Invalid ID format or input
- **404 Not Found** - Contact not found
- **409 Conflict** - Duplicate email
- **422 Unprocessable Entity** - Validation failed or no fields provided
- **500 Internal Server Error** - Server error

---

### 6. Delete Contact

Permanently delete a contact by its UUID.

**Endpoint:** `DELETE /api/contacts/:id`

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string (UUID) | Yes | Contact UUID |

#### Request Example

```typescript
const id = '86c5340a-00e8-4b0c-86fa-b3004c8de7a9';
const response = await fetch(`http://localhost:3000/api/contacts/${id}`, {
  method: 'DELETE'
});

if (response.status === 204) {
  console.log('Contact deleted successfully');
}
```

#### Success Response (204 No Content)

No response body. Status code 204 indicates successful deletion.

#### Error Responses

- **400 Bad Request** - Invalid ID format
- **404 Not Found** - Contact not found
- **500 Internal Server Error** - Server error

---

## Error Handling

### Error Response Format

All error responses follow this structure:

```typescript
interface ErrorResponse {
  code: string;
  message: string;
  details?: string[] | Record<string, any>;
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `INVALID_INPUT` | 400 | Invalid request parameters or ID format |
| `VALIDATION_ERROR` | 422 | Validation failed for request data |
| `CONTACT_NOT_FOUND` | 404 | Contact with specified ID not found |
| `EMAIL_ALREADY_EXISTS` | 409 | Email address already exists |
| `INTERNAL_SERVER_ERROR` | 500 | Unexpected server error |

### Error Response Examples

#### Validation Error (422)

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "details": [
    "First name must be between 2 and 50 characters",
    "Email must be a valid email address"
  ]
}
```

#### Not Found (404)

```json
{
  "code": "CONTACT_NOT_FOUND",
  "message": "Contact not found",
  "details": {
    "id": "86c5340a-00e8-4b0c-86fa-b3004c8de7a9"
  }
}
```

#### Duplicate Email (409)

```json
{
  "code": "EMAIL_ALREADY_EXISTS",
  "message": "A contact with this email already exists",
  "details": {
    "email": "john.doe@example.com"
  }
}
```

---

## TypeScript Types

### Complete Type Definitions

```typescript
// Contact Types
interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

interface CreateContactRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  tags?: string[];
}

interface UpdateContactRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  tags?: string[];
}

// API Response Types
interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

interface ApiErrorResponse {
  success?: false;
  code: string;
  message: string;
  details?: string[] | Record<string, any>;
}

interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// Query Parameters
interface ListContactsParams {
  page?: number;
  pageSize?: number;
  q?: string;
  sort?: 'firstName' | 'lastName' | 'email' | 'createdAt' | 'updatedAt';
  order?: 'asc' | 'desc';
}
```

---

## Usage Examples

### Complete API Client Example

```typescript
const API_BASE_URL = 'http://localhost:3000/api';

class ContactsAPI {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  // List contacts
  async listContacts(params?: ListContactsParams): Promise<ApiSuccessResponse<PaginatedResponse<Contact>>> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params?.q) queryParams.append('q', params.q);
    if (params?.sort) queryParams.append('sort', params.sort);
    if (params?.order) queryParams.append('order', params.order);

    const url = `${this.baseUrl}/contacts${queryParams.toString() ? `?${queryParams}` : ''}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      const error: ApiErrorResponse = await response.json();
      throw new Error(error.message);
    }
    
    return response.json();
  }

  // Get contact by ID
  async getContact(id: string): Promise<ApiSuccessResponse<Contact>> {
    const response = await fetch(`${this.baseUrl}/contacts/${id}`);
    
    if (!response.ok) {
      const error: ApiErrorResponse = await response.json();
      throw new Error(error.message);
    }
    
    return response.json();
  }

  // Create contact
  async createContact(contact: CreateContactRequest): Promise<ApiSuccessResponse<Contact>> {
    const response = await fetch(`${this.baseUrl}/contacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(contact),
    });
    
    if (!response.ok) {
      const error: ApiErrorResponse = await response.json();
      throw new Error(error.message);
    }
    
    return response.json();
  }

  // Update contact (full)
  async updateContact(id: string, contact: CreateContactRequest): Promise<ApiSuccessResponse<Contact>> {
    const response = await fetch(`${this.baseUrl}/contacts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(contact),
    });
    
    if (!response.ok) {
      const error: ApiErrorResponse = await response.json();
      throw new Error(error.message);
    }
    
    return response.json();
  }

  // Update contact (partial)
  async patchContact(id: string, updates: UpdateContactRequest): Promise<ApiSuccessResponse<Contact>> {
    const response = await fetch(`${this.baseUrl}/contacts/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    
    if (!response.ok) {
      const error: ApiErrorResponse = await response.json();
      throw new Error(error.message);
    }
    
    return response.json();
  }

  // Delete contact
  async deleteContact(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/contacts/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const error: ApiErrorResponse = await response.json();
      throw new Error(error.message);
    }
  }
}

// Usage
const api = new ContactsAPI();

// List contacts with search and pagination
const contacts = await api.listContacts({
  page: 1,
  pageSize: 10,
  q: 'john',
  sort: 'firstName',
  order: 'asc'
});

// Create a new contact
const newContact = await api.createContact({
  firstName: 'Yash',
  lastName: 'Gupta',
  email: 'john.doe@example.com',
  phone: '+1234567890',
  tags: ['work', 'friend']
});

// Update contact partially
const updated = await api.patchContact(newContact.data.id, {
  phone: '+1987654321'
});

// Delete contact
await api.deleteContact(newContact.data.id);
```

### React Hook Example

```typescript
import { useState, useEffect } from 'react';

function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContacts = async (params?: ListContactsParams) => {
    setLoading(true);
    setError(null);
    
    try {
      const queryParams = new URLSearchParams();
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());
      if (params?.q) queryParams.append('q', params.q);
      if (params?.sort) queryParams.append('sort', params.sort);
      if (params?.order) queryParams.append('order', params.order);

      const url = `http://localhost:3000/api/contacts${queryParams.toString() ? `?${queryParams}` : ''}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        const errorData: ApiErrorResponse = await response.json();
        throw new Error(errorData.message);
      }
      
      const data: ApiSuccessResponse<PaginatedResponse<Contact>> = await response.json();
      setContacts(data.data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  return { contacts, loading, error, refetch: fetchContacts };
}
```

---

## Status Codes Summary

| Code | Meaning | Endpoints |
|------|---------|-----------|
| **200** | Success | GET, PUT, PATCH |
| **201** | Created | POST |
| **204** | No Content | DELETE |
| **400** | Bad Request | All |
| **404** | Not Found | GET, PUT, PATCH, DELETE |
| **409** | Conflict (Duplicate Email) | POST, PUT, PATCH |
| **422** | Validation Error | POST, PUT, PATCH |
| **500** | Internal Server Error | All |

---

## Notes

1. **Base URL**: Update the `API_BASE_URL` constant based on your environment (development, staging, production).

2. **CORS**: Ensure your backend has CORS configured to allow requests from your frontend origin.

3. **Error Handling**: Always check `response.ok` before parsing JSON. Error responses may have different structures.

4. **UUID Format**: Contact IDs are UUIDs. Ensure you're using the correct format when making requests.

5. **Phone Format**: Phone numbers should follow E.164 format (e.g., `+1234567890`).

6. **Email Uniqueness**: Email addresses must be unique across all contacts.

7. **Pagination**: Page numbers are 1-based (first page is 1, not 0).

8. **Search**: The search query (`q` parameter) searches across `firstName`, `lastName`, and `email` fields (case-insensitive).
