import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorator';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('ese/signup')
  async signUp(@Body() userDto: CreateUserDto) {
    if (
      !userDto.ctoken ||
      userDto.ctoken !== 'd0e0f90f-59b3-4c32-91cc-757e0ca41634'
    ) {
      throw new UnauthorizedException('Unauthorized');
    }
    await this.authService.signUp(userDto);
  }

  @Public()
  @Post('ese/adminSignup')
  async adminSignUp(@Body() userDto: CreateAdminUserDto) {
    if (
      !userDto.ctoken ||
      userDto.ctoken !== 'd0e0f90f-59b3-4c32-91cc-757e0ca41634'
    ) {
      throw new UnauthorizedException('Unauthorized');
    }
    await this.authService.adminSignup(userDto);
  }
}
