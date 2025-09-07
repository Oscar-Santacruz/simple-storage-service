import { registerAs } from '@nestjs/config';

export const APP_CONFIG = registerAs('config', () => {
  return {
    env: process.env.NODE_ENV,
    port: process.env.PORT,
    uploadsPath: process.env.UPLOADS_PATH,
  };
});

export type AppConfigType = typeof APP_CONFIG;
