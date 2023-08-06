import { APIOptions } from '@common/api.options';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { Policies } from '../auth/decorator/policies.decorator';
import { ReportsService } from './reports.service';
import { PolicyAction, Subject } from 'src/auth/policies.types';
import { Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reportsService.findOne(id);
  }
  @Get(':id/data')
  @Roles(Role.INSTRUCTOR,Role.ADMIN,Role.LMS_ADMIN)
  @Policies(
    { action: PolicyAction.Get, subject: Subject.reports },
    { action: PolicyAction.Get, subject: Subject.customerReport },
  )
  generateReportData(@Param('id') id: string, @Query() options: APIOptions) {
    return this.reportsService.generateData(id, options);
  }
}
