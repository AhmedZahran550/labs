import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-firebase-jwt';
import admin from '../firebase';
import { TokenExpiredException } from './token-expired.exception';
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

      // if(firebaseUser.)
      const roles: string[] = firebaseUser?.roles ?? [];
      const newUser = {
        ...firebaseUser,
        id: firebaseUser.uid,
        roles,
        ...firebaseUser.profile,
      };
      return newUser;
    } catch (error) {
      if (error.code && error.code === 'auth/id-token-expired') {
        throw new TokenExpiredException(error);
      }
      throw new UnauthorizedException(error.message, 'UNAUTHORIZED');
    }
  }
}
