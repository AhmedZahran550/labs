import { SetMetadata } from '@nestjs/common';
import {
  AppAbility,
  Policy,
  PolicyAction,
  PolicyHandler,
  Subject,
} from '../policies.types';

export const CHECK_POLICIES_KEY = 'check_policy';
export const CheckPolicies = (...handlers: PolicyHandler[]) =>
  SetMetadata(CHECK_POLICIES_KEY, handlers);

// (ability: AppAbility) => ability.can(Action.Read, Article)

export const Policies = (
  ...policies: { action: PolicyAction; subject: Subject }[]
) => {
  const handlers: PolicyHandler[] = policies.map((p) => {
    return {
      handle: (ability: AppAbility) => ability.can(p.action, p.subject),
    };
  });
  return SetMetadata(CHECK_POLICIES_KEY, handlers);
};
