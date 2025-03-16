import {NextFunction, Request, Response} from 'express';

class HttpError extends Error {
  statusCode: number;
  constructor(message?: string, inStatusCode?: number) {
    super(message);
    this.statusCode = inStatusCode ?? 500;
  }
}

export function mainErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): Response {
  console.error(err);
  const statusCode = err instanceof HttpError ? err.statusCode : 500;
  return res.status(statusCode).send({
    message: err.message,
    success: false,
  });
}
