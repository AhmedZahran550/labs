import { UnauthorizedException } from '@nestjs/common';

export class TokenExpiredException extends UnauthorizedException {
  constructor(private error?: Error) {
    super('ID Token has expired', 'auth/id_token_expired');
  }
}
