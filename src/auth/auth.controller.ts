import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { LTI1Dto } from '../auth/dto';
import { AuthService } from './auth.service';
import { Public } from './decorator';
import { CreateUserDto } from './dto/create-user.dto';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('lti1/token')
  async lti1Authentication(@Body() lti1Dto: LTI1Dto) {
    const token = await this.authService.authenticateWithLTI1(lti1Dto);
    // TODO return token or redirect to url with token param
    return token;
  }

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
}
