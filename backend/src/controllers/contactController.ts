import { type Request, type Response, type NextFunction } from 'express';
import { contactService } from '../services/contactService.js';
import { responseHandler } from '../utils/response.js';
import { AppError, ErrorCodes } from '../types/error.types.js';
import { validateUUID } from '../utils/validation.js';

export class ContactController {
  /**
   * POST /api/contacts
   * Create a new contact
   */
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = req.body;
      const contact = await contactService.create(data);
      responseHandler.created(res, contact, 'Contact created successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/contacts/:id
   * Get a contact by ID
   *
   * @param id - Contact UUID
   */
  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id;

      // Validate ID
      if (!id || typeof id !== 'string' || id.trim().length === 0) {
        throw new AppError(ErrorCodes.INVALID_INPUT, 'Contact ID is required', 400, { id });
      }

      // Validate UUID format
      if (!validateUUID(id.trim())) {
        throw new AppError(
          ErrorCodes.INVALID_INPUT,
          'Invalid contact ID format. Expected UUID format.',
          400,
          { id: id.trim() }
        );
      }

      const contact = await contactService.getById(id.trim());
      responseHandler.success(res, contact, 200, 'Contact retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/contacts
   * Get all contacts with pagination, search, and sorting
   *
   * Query Parameters:
   * - page: Page number (default: 1, min: 1)
   * - pageSize: Items per page (default: 10, min: 1, max: 100)
   * - q: Search query (searches firstName, lastName, email)
   * - sort: Sort field (firstName, lastName, email, createdAt, updatedAt) (default: createdAt)
   * - order: Sort order (asc, desc) (default: desc)
   *
   * Example: GET /api/contacts?page=1&pageSize=10&q=john&sort=firstName&order=asc
   */
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pageParam = req.query.page;
      const pageSizeParam = req.query.pageSize;
      const search = (req.query.q as string) || undefined;
      const sort = (req.query.sort as string) || undefined;
      const orderParam = (req.query.order as string) || 'desc';

      const page = pageParam ? parseInt(pageParam as string, 10) : 1;
      if (isNaN(page) || page < 1) {
        throw new AppError(ErrorCodes.INVALID_INPUT, 'Page must be a positive integer', 400, { page: pageParam });
      }

      const pageSize = pageSizeParam ? parseInt(pageSizeParam as string, 10) : 10;
      if (isNaN(pageSize) || pageSize < 1 || pageSize > 100) {
        throw new AppError(ErrorCodes.INVALID_INPUT, 'Page size must be between 1 and 100', 400, {
          pageSize: pageSizeParam,
        });
      }

      const allowedSortFields = ['firstName', 'lastName', 'email', 'createdAt', 'updatedAt'];
      if (sort && !allowedSortFields.includes(sort)) {
        throw new AppError(
          ErrorCodes.INVALID_INPUT,
          `Sort field must be one of: ${allowedSortFields.join(', ')}`,
          400,
          { sort, allowedFields: allowedSortFields }
        );
      }

      if (orderParam && orderParam !== 'asc' && orderParam !== 'desc') {
        throw new AppError(ErrorCodes.INVALID_INPUT, "Order must be either 'asc' or 'desc'", 400, {
          order: orderParam,
        });
      }

      const order = (orderParam || 'desc') as 'asc' | 'desc';
      const { items, total } = await contactService.getAll(page, pageSize, search, sort, order);
      responseHandler.paginated(res, items, page, pageSize, total);
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/contacts/:id
   * Full update of a contact
   *
   * Requires all required fields: firstName, lastName, email
   * Optional fields: phone, tags
   *
   * @param id - Contact UUID
   * @param body - Full contact data (all required fields must be present)
   *
   * Returns 404 if contact not found
   * Returns 409 if email already exists
   * Returns 422 if validation fails
   */
  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id;

      // Validate ID
      if (!id || typeof id !== 'string' || id.trim().length === 0) {
        throw new AppError(ErrorCodes.INVALID_INPUT, 'Contact ID is required', 400, { id });
      }

      if (!validateUUID(id.trim())) {
        throw new AppError(
          ErrorCodes.INVALID_INPUT,
          'Invalid contact ID format. Expected UUID format.',
          400,
          { id: id.trim() }
        );
      }

      const data = req.body;
      const contact = await contactService.fullUpdate(id.trim(), data);
      responseHandler.success(res, contact, 200, 'Contact updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/contacts/:id
   * Partial update of a contact
   *
   * Updates only the provided fields. At least one field must be provided.
   * Required fields: None (at least one field must be provided)
   * Optional fields: firstName, lastName, email, phone, tags
   *
   * @param id - Contact UUID
   * @param body - Partial contact data (at least one field required)
   *
   * Returns 404 if contact not found
   * Returns 409 if email already exists
   * Returns 422 if validation fails
   *
   * Example: PATCH /api/contacts/{id} with body: { "firstName": "Jane" }
   */
  async patch(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id;

      if (!id || typeof id !== 'string' || id.trim().length === 0) {
        throw new AppError(ErrorCodes.INVALID_INPUT, 'Contact ID is required', 400, { id });
      }

      if (!validateUUID(id.trim())) {
        throw new AppError(
          ErrorCodes.INVALID_INPUT,
          'Invalid contact ID format. Expected UUID format.',
          400,
          { id: id.trim() }
        );
      }

      const data = req.body;
      const contact = await contactService.update(id.trim(), data);
      responseHandler.success(res, contact, 200, 'Contact updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/contacts/:id
   * Delete a contact
   *
   * Permanently deletes a contact by its UUID.
   *
   * @param id - Contact UUID
   *
   * Returns 204 No Content on success
   * Returns 404 if contact not found
   * Returns 400 if ID format is invalid
   *
   * Example: DELETE /api/contacts/86c5340a-00e8-4b0c-86fa-b3004c8de7a9
   */
  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id;

      if (!id || typeof id !== 'string' || id.trim().length === 0) {
        throw new AppError(ErrorCodes.INVALID_INPUT, 'Contact ID is required', 400, { id });
      }

      if (!validateUUID(id.trim())) {
        throw new AppError(
          ErrorCodes.INVALID_INPUT,
          'Invalid contact ID format. Expected UUID format.',
          400,
          { id: id.trim() }
        );
      }

      await contactService.delete(id.trim());
      responseHandler.noContent(res);
    } catch (error) {
      next(error);
    }
  }
}

export const contactController = new ContactController();

