import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserDto } from 'src/common/models/user.model';

export const AuthUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as UserDto;
  },
);
