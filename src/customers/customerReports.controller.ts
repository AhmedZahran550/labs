import { APIOptions } from '@common/api.options';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { Roles } from 'src/auth/decorator';
import { ReportsService } from '../reports/reports.service';

@Controller('customers/:customerId/reports')
export class CustomersReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('/:reportId/data')
  // @Policies({ action: PolicyAction.Get, subject: Subject.customerReports })
  @Roles(Role.LMS_ADMIN, Role.INSTRUCTOR)
  generateReportData(
    @Param('reportId') id: string,
    @Query() options: APIOptions,
    @Param('customerId') customerId: string,
  ) {
    options?.filters?.forEach((f) =>
      f.field === 'customerId' ? (f.value = customerId) : '',
    );
    return this.reportsService.generateData(id, options);
  }
}
