import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { QueriesModule } from 'src/queries/queries.module';

@Module({
  controllers: [ReportsController],
  providers: [ReportsService],
  imports: [QueriesModule],
  exports: [ReportsService],
})
export class ReportsModule {}
