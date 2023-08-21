import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { MyLoggerService } from './common/logger.service';

export const validateionPipe = new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
});

export const GLOBAL_PREFIX = 'api';
export const PORT = process.env.PORT ?? 3000;
async function bootstrap() {
  const app = await NestFactory.create(AppModule,{
    bufferLogs: true,
  });
  app.useLogger(app.get(MyLoggerService));
  app.setGlobalPrefix(GLOBAL_PREFIX);

  registerGlobals(app);
  if (
    process.env.NODE_ENV === 'production' ||
    process.env.NODE_ENV === 'staging' ||
    process.env.NODE_ENV === 'develop'
  ) {
    app.use(helmet());
    await app.listen(PORT);
  }
}

export function registerGlobals(app: INestApplication) {
  if (process.env.CORS_ALLOW_LIST) {
    app.enableCors({
      origin: process.env.CORS_ALLOW_LIST.split(','),
      credentials: Boolean(process.env.CORS_CREDENTIALS),
    });
  }

  app.useGlobalPipes(validateionPipe);
}

bootstrap();
