import { APIOptions } from '@common/api.options';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reportsService.findOne(id);
  }
  @Get(':id/data')
  generateReportData(@Param('id') id: string, @Query() options: APIOptions) {
    return this.reportsService.generateData(id, options);
  }
}
