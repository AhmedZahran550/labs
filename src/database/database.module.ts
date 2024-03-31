import { Global, Module } from '@nestjs/common';
import { BigQueryService } from './big-query.service';

@Global()
@Module({
  providers: [BigQueryService],
  exports: [BigQueryService],
})
export class DatabaseModule {}
