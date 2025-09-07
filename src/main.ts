import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.useLogger(app.get(Logger));

  app.useGlobalPipes(
    new ValidationPipe({ transform: true, validationError: { target: false } }),
  );

  app.enableCors({ origin: true, credentials: true });

  app.enableVersioning();

  const config = new DocumentBuilder()
    .setTitle('Simple Storage Service')
    .setDescription('API REST para almacenamiento de archivos (S3-like)')
    .setVersion('1.0')
    .addServer('/api')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document, { useGlobalPrefix: true });

  app.setGlobalPrefix('/api');

  const port = configService.get('PORT') || 3000;
  console.log(`Server running on port ${port}`);
  await app.listen(port);
}
bootstrap();
