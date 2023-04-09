import { AbilityBuilder, AbilityClass, PureAbility } from '@casl/ability';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CaslAbilityFactory } from 'src/auth/casl-ability.factory';
import { CHECK_POLICIES_KEY } from 'src/auth/decorator/policies.decorator';
import {
  AppAbility,
  PolicyAction,
  PolicyHandler,
  Subjects,
} from 'src/auth/policies.types';
import { mockUser } from './mock.auth.strategy';
import { User } from 'src/auth/entities/user.entity';

@Injectable()
export class MockPoliciesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private caslAbilityFactory: CaslAbilityFactory,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const policyHandlers =
      this.reflector.get<PolicyHandler[]>(
        CHECK_POLICIES_KEY,
        context.getHandler(),
      ) || [];

    const ability = this.caslAbilityFactory.createForUser(mockUser as User);

    return policyHandlers.every((handler) =>
      this.execPolicyHandler(handler, ability),
    );
  }

  private execPolicyHandler(handler: PolicyHandler, ability: AppAbility) {
    if (typeof handler === 'function') {
      return handler(ability);
    }
    return handler.handle(ability);
  }
}
