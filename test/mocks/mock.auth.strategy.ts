import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-firebase-jwt';
@Injectable()
export class MockAuthStrategy extends PassportStrategy(
  Strategy,
  'firebase-auth',
) {
  constructor() {
    super();
    console.log('constructor');
  }
  async validate(token: string) {
    return { id: '123' };
  }
}
