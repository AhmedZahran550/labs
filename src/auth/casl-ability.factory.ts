import { AbilityBuilder, AbilityClass, ExtractSubjectType, PureAbility } from '@casl/ability';
import { Injectable } from '@nestjs/common';
import { UserDto } from 'src/common/models/user.model';
import { AppAbility, PolicyAction, Subject, Subjects } from './policies.types';
import { Role } from './auth.model';

@Injectable()
export class CaslAbilityFactory {
  createForUser(user: UserDto, params?: any) {
    const { can, cannot, build } = new AbilityBuilder<PureAbility<[PolicyAction, Subjects]>>(
      PureAbility as AbilityClass<AppAbility>,
    );

    if (user?.roles?.includes(Role.ADMIN)) {
      can(PolicyAction.Manage, 'all');
    } else if (user?.policies) {
      for (const policy of user?.policies) {
        if (policy.type === 'deny') {
          policy.actions?.forEach((action) => cannot(action, policy.subject));
        } else {
          policy.actions?.forEach((action) => can(action, policy.subject));
        }
      }
    }

    // can(PolicyAction.Manage, 'all'); // read-write access to everything
    // cannot(PolicyAction.Delete, user?, { isPublished: true });

    return build({
      // Read https://casl.js.org/v5/en/guide/subject-type-detection#use-classes-as-subject-types for details
      detectSubjectType: (item) => item.constructor as ExtractSubjectType<Subjects>,
    });
  }
}
