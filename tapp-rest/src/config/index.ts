import {join} from 'path';
import {config as dotConfig} from 'dotenv';
dotConfig({
  path: join(__dirname, '.env'),
});

const Config = {
  APP_PORT: process.env['PORT'] ?? 5003,
  ENV: process.env['ENV'] ?? 'dev',
};

export {Config};
