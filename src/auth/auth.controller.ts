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
import { AuthUser, Public, Roles } from './decorator';
import { UserDto } from '../common/models/user.model';
import { CustomTokenDto } from './dto/custom-token.dto';
import { TempTokenDto } from './dto/temp.token.dto';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  @Post(':id/impersonate')
  impersonate(@Param('id') id: string, @AuthUser() user: UserDto) {
    return this.authService.impersonate(id, user);
  }

  @Post(':id/session/renew')
  postLogin(@Param('id') id: string, @AuthUser() user: UserDto) {
    if (id !== user.id) {
      throw new ForbiddenException();
    }
    return this.authService.renewSession(user);
  }

  @Delete(':id/session')
  deleteSession(@Param('id') id: string, @AuthUser() user: UserDto) {
    if (id !== user.id) {
      throw new ForbiddenException();
    }
    return this.authService.logout(user);
  }

  @Delete('logout')
  @Roles(Role.USER)
  logout(@AuthUser() user: UserDto) {
    return this.authService.logout(user);
  }

  @Roles(Role.ADMIN)
  @Post('temp-token')
  getTempToken(@Body() dto: TempTokenDto) {
    return this.authService.generateTempToken(dto.email, dto.payload, dto.options);
  }

  @Public()
  @Post('custom-token')
  async getCustomToken(@Body() dto: CustomTokenDto) {
    const ctoken = await this.authService.generateCustomToken(dto.tempToken);
    return {
      ctoken
    };
  }
}
