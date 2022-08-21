import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Strategy, ExtractJwt } from 'passport-firebase-jwt';
import admin from '../firebase';
import { Role } from './auth.model';
import { TokenExpiredException } from './TokenExpiredException';
@Injectable()
export class FirebaseAuthStrategy extends PassportStrategy(
  Strategy,
  'firebase-auth',
) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    });
  }

  async validate(token: string) {
    try {
      const firebaseUser: any = await admin.auth().verifyIdToken(token);
      if (!firebaseUser) {
        throw new UnauthorizedException('Invalid token');
      }
      const roles: string[] = firebaseUser?.roles ?? [];
      return { ...firebaseUser, roles };
    } catch (error) {
      if (error.code && error.code === 'auth/id-token-expired') {
        throw new TokenExpiredException(error);
      }
      throw new UnauthorizedException(error.message, 'UNAUTHORIZED');
    }
  }
}
