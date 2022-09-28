import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AllExceptionsFilter } from './common/exception.filter';
import { LoggingInterceptor } from './common/interceptors/logger.interceptor';
import { LoggerMiddleware } from './common/logger.middleware';
import { ExperimentsModule } from './experiments/experiments.module';
import { ScoresModule } from './scores/scores.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ClientsModule } from './clients/clients.module';
import { ExercisesModule } from './exercises/exercises.module';
import { CustomersModule } from './customers/customers.module';
import { CommonModule } from './common/common.module';
import { CoursesModule } from './courses/courses.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    CommonModule,
    AuthModule,
    UsersModule,
    ExperimentsModule,
    ScoresModule,
    ExercisesModule,
    ConfigModule,
    ClientsModule,
    AnalyticsModule,
    CustomersModule,
    CoursesModule,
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
