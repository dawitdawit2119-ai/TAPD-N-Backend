import {join} from 'path';
import {config as dotConfig} from 'dotenv';
dotConfig({
  path: join(__dirname, '.env'),
});

const Config = {
  APP_PORT: process.env['PORT'] ?? 5003,
  ENV: process.env['ENV'] ?? 'dev',
  DB_URL: process.env['DB_URL'] ?? 'mongodb://localhost:27017/tapp',
};

export {Config};
