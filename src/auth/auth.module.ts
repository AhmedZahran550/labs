import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import { CoursesModule } from 'src/courses/courses.module';
import { CustomersModule } from 'src/customers/customers.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthESEService } from './auth.ese.service';
import { AuthService } from './auth.service';
import { FirebaseAuthStrategy } from './firebase-auth.strategy';
import { FirebaseAuthGuard } from './guard';
import { RolesGuard } from './guard/roles.guard';
import { PoliciesGuard } from './guard/policies.guard';
import { CaslAbilityFactory } from './casl-ability.factory';

@Module({
  exports: [CaslAbilityFactory],
  imports: [
    UsersModule,
    CustomersModule,
    CoursesModule,
    PassportModule.register({ defaultStrategy: 'firebase-auth' }),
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
    AuthESEService,
  ],
})
export class AuthModule {}
