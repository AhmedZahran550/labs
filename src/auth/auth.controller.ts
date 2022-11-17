import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorator';
import { CreateUserDto } from './dto/create-user.dto';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('ese/signup')
  async signUp(
    @Headers('token') token: string,
    @Headers('code') vCode: string,
    @Body() userDto: CreateUserDto,
  ) {
    if (token !== 'd0e0f90f-59b3-4c32-91cc-757e0ca41634') {
      throw new UnauthorizedException('Unauthorized');
    }
    console.log(token, vCode);
    await this.authService.eseSignUp(userDto, vCode);
  }

  @Public()
  @Post('ese/adminSignup')
  async adminSignUp(
    @Headers('token') token: string,
    @Body() userDto: CreateUserDto,
  ) {
    await this.authService.eseAdminSignup(userDto);
  }

  @Public()
  @Get('ese/vcode/:vcode')
  @UseNotFoundInterceptor()
  getVcode(@Param('vcode') vcode: string) {
    return this.authService.getVcode(vcode);
  }
}
