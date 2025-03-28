import {NextFunction, Request, Response} from 'express';
import {APIResponse} from '@libs';
import * as Service from '../services';

export async function startStream(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const response = await Service.startStream(req.body as any);
    return APIResponse.created(res, 'Stream started', response);
  } catch (err) {
    console.log({err});
    next(err);
  }
}

export async function stopStream(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const response = await Service.stopStream(req.body as any);
    return APIResponse.created(res, 'Stream stopped', response);
  } catch (err) {
    console.log({err});
    next(err);
  }
}

export async function postRecording(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const response = await Service.postRecording(req.body as any);
    return APIResponse.created(res, 'Recording posted', response);
  } catch (err) {
    console.log({err});
    next(err);
  }
}
