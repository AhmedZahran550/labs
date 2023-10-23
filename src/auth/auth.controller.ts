import { Controller, ForbiddenException, Param, Post } from '@nestjs/common';
import { Role } from './auth.model';
import { AuthService } from './auth.service';
import { AuthUser, Roles } from './decorator';
import { User } from './entities/user.entity';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Roles(Role.ADMIN)
  @Post(':id/impersonate')
  impersonate(@Param('id') id: string) {
    return this.authService.impersonate(id);
  }

  @Post(':id/postLogin')
  postLogin(@Param('id') id: string, @AuthUser() user: User) {
    if (id !== user.id) {
      throw new ForbiddenException();
    }
    return this.authService.postLogin(user);
  }

  @Post(':id/postLogout')
  postLogout(@Param('id') id: string, @AuthUser() user: User) {
    if (id !== user.id) {
      throw new ForbiddenException();
    }
    return this.authService.postLogout(user);
  }
}
