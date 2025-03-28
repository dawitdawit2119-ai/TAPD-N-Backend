import {Router} from 'express';
import * as Controller from '../controllers/zego';

const router = Router();

export default async (app: Router) => {
  app.use('/zego', router);

  router.post('/start-stream', Controller.startStream);
  router.post('/stop-stream', Controller.stopStream);
  router.post('/post-recording', Controller.postRecording);
};
