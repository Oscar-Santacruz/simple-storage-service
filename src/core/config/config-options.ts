import { ConfigModuleOptions } from '@nestjs/config';
import * as Joi from 'joi';

export const configOptions: ConfigModuleOptions = {
  envFilePath: '.env',
  isGlobal: true,
  validationSchema: Joi.object({
    NODE_ENV: Joi.string().valid('local', 'development', 'production', 'test').default('local'),
    PORT: Joi.number().default(3000),
    UPLOADS_PATH: Joi.string().default('./uploads'),
  }),
};
