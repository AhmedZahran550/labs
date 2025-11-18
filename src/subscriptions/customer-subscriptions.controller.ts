import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Role } from 'src/auth/auth.model';
import { Roles } from 'src/auth/decorator';
import { QueryOptions } from 'src/database/query-options';

@Roles(Role.ADMIN, Role.LMS_ADMIN)
@Controller('customers/:customerId/subscriptions')
export class CustomerSubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get()
  findAll(@Param('customerId') customerId: string, @Paginate() query: QueryOptions) {
    return this.subscriptionsService.findAll({ ...query, where: { customer: { id: customerId } } });
  }

  @Get(':subscriptionId')
  findOne(
    @Param('customerId', ParseUUIDPipe) customerId: string,
    @Param('subscriptionId', ParseUUIDPipe) subscriptionId: string,
  ) {
    return this.subscriptionsService.findOne(subscriptionId, {
      where: { customer: { id: customerId } },
      findOrFail: true,
    });
  }
}
