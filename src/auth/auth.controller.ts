import { Body, Controller, Post } from '@nestjs/common';
import { LTI1Dto, LTI3Dto } from '../auth/dto';
import { AnyValidBody } from '../common/decorators/anyValidBody.decorator';
import { AuthService } from './auth.service';
import { Public } from './decorator';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('lti1/token')
  async lti1Authentication(@AnyValidBody() lti1Dto: LTI1Dto) {
    const token = await this.authService.authenticateWithLTI1(lti1Dto);
    // TODO return token or redirect to url with token param
    return token;
  }

  @Public()
  @Post('lti3/token')
  async lti3Authentication(@Body() lti3Dto: LTI3Dto) {
    const token = await this.authService.authenticateWithLTI3(lti3Dto);
    // TODO return token or redirect to url with token param
    return { token };
  }
}
