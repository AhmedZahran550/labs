import { Controller, Get, Post } from '@nestjs/common';
import { Public, Roles } from './auth/decorator';
import { Role } from './auth/auth.model';
import { EmailService } from '@common/email.service';

@Controller('/')
export class AppController {
  constructor(private emailService: EmailService) {}
  @Get('health')
  @Public()
  health() {
    return 'ok';
  }

  @Roles(Role.ADMIN)
  @Post('email/test')
  async testemail() {
    await this.emailService.sendEmail({
      from: 'operations@siminds.com',
      to: 'mibrahim@arconme.com',
      subject: 'Test Email',
      template: 'test-email',
      context: {
        name: 'Mohamed',
      },
    })
  }
}
