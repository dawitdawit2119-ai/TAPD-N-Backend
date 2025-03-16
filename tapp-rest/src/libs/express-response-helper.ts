import {Response} from 'express';

export class APIResponse {
  private static sendResponse(
    res: Response,
    statusCode: number,
    data: unknown,
  ) {
    res.status(statusCode).send(data);
  }

  static success(
    res: Response,
    message: string = 'Success',
    data: unknown = null,
  ) {
    this.sendResponse(res, 200, {success: true, message, data});
  }

  static created(
    res: Response,
    message: string = 'Resource created',
    data: unknown = null,
  ) {
    this.sendResponse(res, 201, {success: true, message, data});
  }

  static accepted(
    res: Response,
    message: string = 'Request accepted',
    data: unknown = null,
  ) {
    this.sendResponse(res, 202, {success: true, message, data});
  }

  static noContent(res: Response, message: string = 'No content') {
    this.sendResponse(res, 204, {success: true, message});
  }

  static badRequest(
    res: Response,
    message: string = 'Bad request',
    error: unknown = null,
  ) {
    this.sendResponse(res, 400, {success: false, message, error});
  }

  static unauthorized(
    res: Response,
    message: string = 'Unauthorized',
    error: unknown = null,
  ) {
    this.sendResponse(res, 401, {success: false, message, error});
  }

  static forbidden(
    res: Response,
    message: string = 'Forbidden',
    error: unknown = null,
  ) {
    this.sendResponse(res, 403, {success: false, message, error});
  }

  static notFound(res: Response, message: string = 'Resource not found') {
    this.sendResponse(res, 404, {success: false, message});
  }

  static conflict(
    res: Response,
    message: string = 'Conflict',
    error: unknown = null,
  ) {
    this.sendResponse(res, 409, {success: false, message, error});
  }

  static serverError(
    res: Response,
    message: string = 'Internal server error',
    error: unknown = null,
  ) {
    this.sendResponse(res, 500, {success: false, message, error});
  }
}
