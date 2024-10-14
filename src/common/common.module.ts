import { Global, Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { LoggerService } from './logger.service';

@Global()
@Module({
  providers: [EmailService, LoggerService],
  exports: [EmailService, LoggerService],
})
export class CommonModule {}
