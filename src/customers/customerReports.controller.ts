import { APIOptions } from '@common/api.options';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { Policies } from '../auth/decorator/policies.decorator';
import { ReportsService } from '../reports/reports.service';
import { PolicyAction, Subject } from 'src/auth/policies.types';

@Controller('customers/:customerId/reports')
export class CustomersReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('/:reportId/data')
  @Policies({ action: PolicyAction.Get, subject: Subject.customerReports })
  generateReportData(
    @Param('reportId') id: string,
    @Query() options: APIOptions,
    @Param('customerId') customerId: string,
  ) {
    options.filters.forEach((f) =>
      f.field === 'customerId' ? (f.value = customerId) : '',
    );
    return this.reportsService.generateData(id, options);
  }
}
