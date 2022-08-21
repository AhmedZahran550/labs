import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { AllExceptionsFilter } from './common/exception.filter';
import { LoggingInterceptor } from './common/interceptors/logger.interceptor';
import { LoggerMiddleware } from './common/logger.middleware';
import { ExperimentsModule } from './experiments/experiments.module';
import { UsersModule } from './users/users.module';
import { ScoresModule } from './scores/scores.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ExercisesModule } from './exercises/exercises.module';
import { ClientsModule } from './clients/clients.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    AuthModule,
    UsersModule,
    ExperimentsModule,
    ScoresModule,
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
    }),
    ExercisesModule,
    ConfigModule,
    ClientsModule,
    AnalyticsModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
