import {Router} from 'express';
import zegoRoutes from './routes/zego';

export default async () => {
  const router = Router();
  await zegoRoutes(router);
  return router;
};
