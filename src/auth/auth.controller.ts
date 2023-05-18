import { Controller } from '@nestjs/common';
@Controller('auth')
export class AuthController {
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
