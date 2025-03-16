import {Router} from 'express';
import * as Controller from '../controllers/zego';

const router = Router();

export default async (app: Router) => {
  app.use('/zego', router);

  router.post('', Controller.recording);
};
