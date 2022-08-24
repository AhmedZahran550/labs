import { Injectable } from '@nestjs/common';
import { LTI1Dto, LTI3Dto } from 'src/auth/dto';
import { auth } from '../firebase';
import { Role } from './auth.model';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  async authenticateWithLTI1(lti1Dto: LTI1Dto) {
    try {
      // console.log('CLIENT_VERSION_HARD', process.env.CLIENT_VERSION_HARD);
      const token = await auth.createCustomToken('1', {
        roles: [Role.LEARNER, Role.USER],
        client: {
          version: {
            hard: process.env.CLIENT_VERSION_HARD,
            soft: process.env.CLIENT_VERSION_SOFT,
          },
        },
        profile: {
          displayName: 'LMS Test account',
        },
      });
      // const hmac = crypto
      //   .createHmac('sha256', process.env.HMAC_PRIATE_KEY ?? 'siminds')
      //   .update(token)
      //   .digest('hex');
      return { token };
    } catch (error) {
      console.error(error);
    }
  }
  async authenticateWithLTI3(lti3Dto: LTI3Dto) {
    const token = await auth.createCustomToken('1', {
      profile: {
        displayName: 'LMS Test account',
      },
      roles: [Role.LEARNER],
    });
    return token;
  }

  private getLti1Roles(rolesString: string) {
    const roles = [];
    if (rolesString.toLowerCase().includes('instructor')) {
      roles.push(Role.INSTRUCTOR);
    }
    if (rolesString.toLowerCase().includes('learner')) {
      roles.push(Role.LEARNER);
    }
    if (rolesString.toLowerCase().includes('administrator')) {
      roles.push(Role.LMS_ADMIN);
    }
    return roles;
  }
}
