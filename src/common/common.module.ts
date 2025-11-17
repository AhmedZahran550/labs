import { Global, Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { LoggerService } from './logger.service';
import { CacheService } from './cache.service';

@Global()
@Module({
  providers: [EmailService, LoggerService, CacheService],
  exports: [EmailService, LoggerService, CacheService],
})
export class CommonModule {}
