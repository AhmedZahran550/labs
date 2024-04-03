import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Param,
  Post,
} from '@nestjs/common';
import { Role } from './auth.model';
import { AuthService } from './auth.service';
import { AuthUser, Roles } from './decorator';
import { User } from './entities/user.entity';
import { CustomTokenDto } from './dto/custom-token.dto';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  @Post(':id/impersonate')
  impersonate(@Param('id') id: string, @AuthUser() user: User) {
    return this.authService.impersonate(id, user);
  }

  @Post(':id/session/renew')
  postLogin(@Param('id') id: string, @AuthUser() user: User) {
    if (id !== user.id) {
      throw new ForbiddenException();
    }
    return this.authService.renewSession(user);
  }

  @Delete(':id/session')
  deleteSession(@Param('id') id: string, @AuthUser() user: User) {
    if (id !== user.id) {
      throw new ForbiddenException();
    }
    return this.authService.logout(user);
  }

  @Delete('logout')
  @Roles(Role.USER)
  logout(@AuthUser() user: User) {
    return this.authService.logout(user);
  }

  @Roles(Role.ADMIN)
  @Post('custom-token')
  getCustomToken(@Body() dto: CustomTokenDto) {
    return this.authService.generateCustomTokenByEmail(dto.email);
  }
}
