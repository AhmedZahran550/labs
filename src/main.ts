import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

export const validateionPipe = new ValidationPipe({
  transform: true,
  whitelist: true,
});

export const GLOBAL_PREFIX = 'api';
export const PORT = 3000;
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  registerGlobals(app);
  await app.listen(PORT);
}

export function registerGlobals(app: INestApplication) {
  app.use(helmet());
  if (process.env.CORS_ALLOW_LIST) {
    app.enableCors({
      origin: process.env.CORS_ALLOW_LIST.split(','),
      credentials: Boolean(process.env.CORS_CREDENTIALS),
    });
  }
  app.setGlobalPrefix(GLOBAL_PREFIX);

  app.useGlobalPipes(validateionPipe);
}

bootstrap();
