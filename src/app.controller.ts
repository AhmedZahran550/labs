import { Controller, Get } from '@nestjs/common';
import { Public } from './auth/decorator';

@Controller('/')
export class AppController {
  @Get('health')
  @Public()
  health() {
    return 'ok';
  }
}
