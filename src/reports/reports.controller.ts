import { APIOptions, Filter } from '@common/api.options';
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
  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  generateReportData(
    @Param('id') id: string,
    @AuthUser() user: User,
    @Query() options: APIOptions,
  ) {
    if (user.roles.includes(Role.LMS_ADMIN)) {
      const filters: Filter[] = [
        ...options.filters,
        {
          field: 'customerId',
          value: user.customer.id,
        },
      ];
      options.filters = filters;
    }
    return this.reportsService.generateData(id, options);
  }
}
