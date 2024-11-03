import { Module, forwardRef } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import { CoursesModule } from 'src/courses/courses.module';
import { CustomersModule } from 'src/customers/customers.module';
import { SessionsModule } from 'src/sessions/sessions.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CaslAbilityFactory } from './casl-ability.factory';
import { FirebaseAuthStrategy } from './firebase-auth.strategy';
import { FirebaseAuthGuard } from './guard';
import { PoliciesGuard } from './guard/policies.guard';
import { RolesGuard } from './guard/roles.guard';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Analytics } from 'src/analytics/entities/analytics.entity';
import { AnalyticsService } from 'src/analytics/analytics.service';

@Module({
  exports: [CaslAbilityFactory, AuthService, AnalyticsService],
  imports: [
    UsersModule,
    CustomersModule,
    forwardRef(() => CoursesModule),
    PassportModule.register({ defaultStrategy: 'firebase-auth' }),
    SessionsModule,
    TypeOrmModule.forFeature([Analytics]),
  ],
  controllers: [AuthController],
  providers: [
    FirebaseAuthStrategy,
    CaslAbilityFactory,
    {
      provide: APP_GUARD,
      useExisting: FirebaseAuthGuard,
    },
    FirebaseAuthGuard,
    {
      provide: APP_GUARD,
      useExisting: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useExisting: PoliciesGuard,
    },
    RolesGuard,
    PoliciesGuard,
    AuthService,
    AnalyticsService,
  ],
})
export class AuthModule {}
