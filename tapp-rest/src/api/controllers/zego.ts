import {NextFunction, Request, Response} from 'express';
import {APIResponse} from '@libs';
import * as Service from '../services';

export async function recording(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const response = await Service.recording(req.body as any);
    return APIResponse.created(res, 'Recording created', response);
  } catch (err) {
    console.log({err});
    next(err);
  }
}
