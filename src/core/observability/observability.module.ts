import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { APP_CONFIG } from '../config/config-loader';
import { ConfigType } from '@nestjs/config';

@Module({
  imports: [
    LoggerModule.forRootAsync({
      inject: [APP_CONFIG.KEY],
      useFactory: (config: ConfigType<typeof APP_CONFIG>) => {
        return {
          pinoHttp: {
            transport:
              config.env !== 'production'
                ? {
                    target: 'pino-pretty',
                    options: {
                      singleLine: true,
                    },
                  }
                : undefined,
            autoLogging: false,
          },
        };
      },
    }),
  ],
})
export class ObservabilityModule {}
