import { APIOptions } from '@common/api.options';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { User } from 'src/auth/entities/user.entity';
import { ReportsService } from './reports.service';

@Controller('reports')
@Roles(Role.ADMIN)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reportsService.findOne(id);
  }
  @Get(':id/data')
  // @Policies({ action: PolicyAction.Get, subject: Subject.reports })
  @Roles(Role.ADMIN)
  generateReportData(@Param('id') id: string, @Query() options: APIOptions) {
    return this.reportsService.generateData(id, options);
  }
}
