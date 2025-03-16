import {Response, Request, NextFunction} from 'express';
import {validationResult} from 'express-validator';
import {APIResponse} from '@libs';

export function handleExpressValidation(
  req: Request,
  res: Response,
  next: NextFunction,
): Response | void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return APIResponse.badRequest(res, 'Validation failed', errors.array());
  }
  next();
}
