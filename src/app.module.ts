import {
  CacheModule,
  MiddlewareConsumer,
  Module,
  NestModule,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AllExceptionsFilter } from '@filters/exception.filter';
import { LoggingInterceptor } from '@interceptors/logger.interceptor';
import { LoggerMiddleware } from '@middlewares/logger.middleware';
import { ExperimentsModule } from './experiments/experiments.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ClientsModule } from './clients/clients.module';
import { ExercisesModule } from './exercises/exercises.module';
import { CustomersModule } from './customers/customers.module';
import { CommonModule } from './common/common.module';
import { CoursesModule } from './courses/courses.module';
import { AppController } from './app.controller';
import { SurveysModule } from './surveys/surveys.module';
import { FeedbacksModule } from './feedbacks/feedbacks.module';
import { DraftsModule } from './drafts/drafts.module';

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot(),
    CacheModule.register({
      // ttl: 60, // seconds
      // max: 50, // maximum number of items in cache
      isGlobal: true,
    }),
    CommonModule,
    AuthModule,
    UsersModule,
    ExperimentsModule,
    ExercisesModule,
    ConfigModule,
    ClientsModule,
    AnalyticsModule,
    CustomersModule,
    CoursesModule,
    SurveysModule,
    FeedbacksModule,
    DraftsModule,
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
