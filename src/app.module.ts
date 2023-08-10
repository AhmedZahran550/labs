import { AllExceptionsFilter } from '@filters/exception.filter';
import { LoggingInterceptor } from '@interceptors/logger.interceptor';
import { LoggerMiddleware } from '@middlewares/logger.middleware';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { CacheModule } from '@nestjs/cache-manager';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AnalyticsModule } from './analytics/analytics.module';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { ClientsModule } from './clients/clients.module';
import { CommonModule } from './common/common.module';
import { CoursesModule } from './courses/courses.module';
import { CustomersModule } from './customers/customers.module';
import { ExercisesModule } from './exercises/exercises.module';
import { ExperimentsModule } from './experiments/experiments.module';
import { SurveysModule } from './surveys/surveys.module';
import { UsersModule } from './users/users.module';

import { DraftsModule } from './drafts/drafts.module';
import { FeedbacksModule } from './feedbacks/feedbacks.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { ScoresModule } from './scores/scores.module';
import { ReportsModule } from './reports/reports.module';
import { QueriesModule } from './queries/queries.module';
import { ComponentsModule } from './components/components.module';
import { LocalizationUiModule } from './localization-ui/localization-ui.module';


@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot(),
    CacheModule.register({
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
    MailerModule.forRoot({
      transport: process.env.SMTP_TRANSPORT,
      template: {
        dir: __dirname + '/templates',
        adapter: new HandlebarsAdapter(),
        options: {
          strict: true,
        },
      },
    }),
    ScoresModule,
    ReportsModule,
    QueriesModule,
    ComponentsModule,
    LocalizationUiModule,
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
