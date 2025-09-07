import { Module } from '@nestjs/common';
import { ApiModule } from './api/api.module';
import { configOptions } from './core/config/config-options';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';

@Module({
  imports: [
    ConfigModule.forRoot(configOptions),
    LoggerModule.forRoot({
      pinoHttp: {
        transport: {
          target: 'pino-pretty',
          options: {
            singleLine: true,
          },
        },
      },
    }),
    ApiModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
