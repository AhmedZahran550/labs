import { Global, Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { MyLoggerService } from './logger.service';

@Global()
@Module({
  providers: [EmailService, MyLoggerService],
  exports: [EmailService, MyLoggerService],
})
export class CommonModule {}
