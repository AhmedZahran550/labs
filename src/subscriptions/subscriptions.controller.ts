import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Roles, AuthUser } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { UserDto } from '@common/models/user.model';
import { QueryOptions } from 'src/database/query-options';

@Roles(Role.ADMIN)
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  create(@Body() createSubscriptionDto: CreateSubscriptionDto, @AuthUser() user: UserDto) {
    createSubscriptionDto.createdBy = user.id;
    return this.subscriptionsService.create(createSubscriptionDto);
  }

  @Get()
  findAll(@Paginate() query: QueryOptions) {
    return this.subscriptionsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subscriptionsService.findOneOrFail(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSubscriptionDto: UpdateSubscriptionDto) {
    return this.subscriptionsService.update(id, updateSubscriptionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.subscriptionsService.softDelete(id);
  }
}
