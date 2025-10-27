import { Module } from '@nestjs/common';
import { RequestQuotesService } from './request-quotes.service';
import { RequestQuotesController } from './request-quotes.controller';

@Module({
  controllers: [RequestQuotesController],
  providers: [RequestQuotesService],
})
export class RequestQuotesModule {}
