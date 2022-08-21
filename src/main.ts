import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  if (process.env.CORS_ALLOW_LIST) {
    app.enableCors({
      origin: process.env.CORS_ALLOW_LIST.split(','),
      credentials: Boolean(process.env.CORS_CREDENTIALS),
    });
  }
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      // forbidNonWhitelisted: true,
      // forbidUnknownValues: true,
    }),
  );

  await app.listen(3000);
}
bootstrap();
