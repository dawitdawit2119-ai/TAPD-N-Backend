import express from 'express';
import cors from 'cors';
import mainRoutes from '../api/';
import {mainErrorHandler} from '@libs';

export default async (app: express.Application) => {
  app.use(cors());

  app.use(express.urlencoded({extended: false, limit: '500mb'}));
  app.use(express.json({limit: '500mb'}));

  // Load API routes
  app.use('/api/', await mainRoutes());

  // Main Error Handler
  app.use(mainErrorHandler);

  // Return 404 on all unused routes
  app.use((_req, res) => {
    res.status(404).send('Page does not exist!');
  });
};
