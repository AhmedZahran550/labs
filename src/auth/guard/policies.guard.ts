import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Filter } from '../../common/api.options';
import { CaslAbilityFactory } from '../casl-ability.factory';
import { CHECK_POLICIES_KEY } from '../decorator/policies.decorator';
import { AppAbility, PolicyHandler } from '../policies.types';

@Injectable()
export class PoliciesGuard implements CanActivate {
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

    const { user, query } = context.switchToHttp().getRequest();
    const customerId:Filter = query.filters.find(
      (f:Filter) => f.field === 'customerId',
    );
    const ability = this.caslAbilityFactory.createForUser(
      user,
      customerId?.value
    );

    return policyHandlers.length
      ? policyHandlers.some((handler) =>
          this.execPolicyHandler(handler, ability),
        )
      : true;
  }

  private execPolicyHandler(handler: PolicyHandler, ability: AppAbility) {
    if (typeof handler === 'function') {
      return handler(ability);
    }
    return handler.handle(ability);
  }
}
