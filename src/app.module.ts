import { AllExceptionsFilter } from '@filters/exception.filter';
import { LoggingInterceptor } from '@interceptors/logger.interceptor';
import { LoggerMiddleware } from '@middlewares/logger.middleware';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-store';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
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

import { MailerModule } from '@nestjs-modules/mailer';
import { ComponentsModule } from './components/components.module';
import { ContentModule } from './content/content.module';
import { DraftsModule } from './drafts/drafts.module';
import { FeedbacksModule } from './feedbacks/feedbacks.module';
import { QueriesModule } from './queries/queries.module';
import { ReportsModule } from './reports/reports.module';
import { SessionsModule } from './sessions/sessions.module';
import { cacheConfigFactory } from './common/cacheManager';
import { KitsModule } from './kits/kits.module';
import { KitActivationsModule } from './kit-activations/kit-activations.module';
import { TicketsModule } from './tickets/tickets.module';
import { NotificationsModule } from './notifications/notifications.module';
import { LicensesModule } from './licenses/licenses.module';
import { ClassesModule } from './classes/classes.module';
import { LeaderboardsModule } from './leaderboards/leaderboards.module';
import { DatabaseModule } from './database/database.module';
import { JwtModule } from '@nestjs/jwt';
import { join } from 'path';
import { QuestionsModule } from './questions/questions.module';
import { MissionsModule } from './missions/missions.module';
import { RequestQuotesModule } from './request-quotes/request-quotes.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import databaseConfig from './config/database.config';
import { CacheInterceptor } from '@interceptors/cache.interceptor';
import { DashboardModule } from './dashboard/dashboard.module';

const envFilePath = [`${process.cwd()}/src/config/env/${process.env.NODE_ENV ?? 'development'}.env`];
@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({
      // envFilePath,
      isGlobal: true,
      cache: true,
      expandVariables: true,
      load: [databaseConfig],
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
    ...(() => {
      const configService = new ConfigService(); // Create a new instance of ConfigService to access the environment variables
      const isCacheEnabled = (configService.get<string>('CACHE_ENABLED')?.toLowerCase() ?? 'true') === 'true';
      if (isCacheEnabled ?? true) {
        console.log('Caching is ENABLED.');
        return [
          CacheModule.registerAsync({
            imports: [ConfigModule],
            useFactory: cacheConfigFactory,
            inject: [ConfigService],
            isGlobal: true,
          }),
        ];
      } else {
        console.log('Caching is DISABLED.');
        return [];
      }
    })(),
    CommonModule,
    DatabaseModule,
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
        dir: join(__dirname, 'templates'),
        adapter: new HandlebarsAdapter(),
        options: {
          strict: true,
        },
      },
    }),
    ReportsModule,
    QueriesModule,
    ComponentsModule,
    ContentModule,
    SessionsModule,
    KitsModule,
    KitActivationsModule,
    TicketsModule,
    NotificationsModule,
    LicensesModule,
    ClassesModule,
    LeaderboardsModule,
    QuestionsModule,
    MissionsModule,
    RequestQuotesModule,
    SubscriptionsModule,
    DashboardModule,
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
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
