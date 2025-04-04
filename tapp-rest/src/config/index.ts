import {join} from 'path';
import {config as dotConfig} from 'dotenv';
dotConfig({
  path: join(__dirname, '..', '..', '.env'),
});

const Config = {
  APP_PORT: process.env['PORT'] ?? 5003,
  ENV: process.env['ENV'] ?? 'dev',
  DB_URL: process.env['DB_URL'] ?? 'mongodb://localhost:27017/tapp',
  AWS: {
    ACCESS_KEY_ID: process.env['AWS_ACCESS_KEY_ID'] ?? '',
    ACCESS_KEY_SECRET: process.env['AWS_ACCESS_KEY_SECRET'] ?? '',
    REGION: process.env['AWS_REGION'] ?? '',
    BUCKET: process.env['AWS_BUCKET'] ?? '',
  },
  ZEGO: {
    APP_ID: process.env['ZEGO_APP_ID'] ?? '',
    APP_SECRET: process.env['ZEGO_APP_SECRET'] ?? '',
  },
};

export {Config};
