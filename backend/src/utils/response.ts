import { type Response } from 'express';

class ResponseHandler {
  success(res: Response, data: unknown, status = 200, message?: string): void {
    const body: { data: unknown; message?: string } = { data, ...(message ? { message } : {}) };
    res.status(status).json(body);
  }

  paginated(res: Response, items: unknown[], page: number, pageSize: number, total: number): void {
    const response = {
      items,
      page,
      pageSize,
      total,
    };

    res.status(200).json(response);
  }

  created(res: Response, data: unknown, message?: string): void {
    this.success(res, data, 201, message);
  }

  noContent(res: Response): void {
    res.status(204).send();
  }

  error(res: Response, status: number, code: string, message: string, details?: unknown): void {
    const body: { code: string; message: string; details?: unknown } = { code, message, ...(details ? { details } : {}) };
    res.status(status).json(body);
  }
}

export const responseHandler = new ResponseHandler();

