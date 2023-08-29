import { Controller, Param, Post } from '@nestjs/common';
import { Role } from './auth.model';
import { AuthService } from './auth.service';
import { Roles } from './decorator';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  
  @Roles(Role.ADMIN)
  @Post(':id/impersonate')
  impersonate(@Param('id') id: string) {
    return this.authService.impersonate(id);
  }
  // @Public()
  // @Post('ese/signup')
  // async signUp(
  //   @Headers('token') token: string,
  //   @Headers('code') vCode: string,
  //   @Body() userDto: CreateUserDto,
  // ) {
  //   if (token !== 'd0e0f90f-59b3-4c32-91cc-757e0ca41634') {
  //     throw new UnauthorizedException('Unauthorized');
  //   }
  //   await this.authEseService.eseSignUp(userDto, vCode);
  // }
}
