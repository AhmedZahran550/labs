import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-firebase-jwt';
@Injectable()
export class MockAuthStrategy extends PassportStrategy(
  Strategy,
  'firebase-auth',
) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    });
  }
  async validate(token: string) {
    return mockUser;
  }
}

export const mockUser = {
  id: '1',
  customer: {
    id: '1',
  },
  roles: ['admin', 'instructor', 'learner'],
};
