import {join} from 'path';
import {config as dotConfig} from 'dotenv';
dotConfig({
  path: join(__dirname, '.env'),
});

const Config = {
  APP_PORT: process.env['PORT'] ?? 5003,
  ENV: process.env['ENV'] ?? 'dev',
};

function getEnvVar(enVar: string): string {
  return process.env[enVar] ?? throwMissing(enVar);
}

function throwMissing(evnVar: string): never {
  throw new Error('Missing environment variable: ' + evnVar);
}

export {Config};
