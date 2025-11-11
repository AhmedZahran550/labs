import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Subscription } from '../database/entities/subscription.entity';
import { Repository } from 'typeorm';
import { DBService } from 'src/database/db.service';
import { QueryConfig } from 'src/database/query-options';
import { FilterOperator } from 'nestjs-paginate';
import { Customer } from 'src/database/entities/customer.entity';

export const SUBSCRIPTION_PAGINATION_CONFIG: QueryConfig<Subscription> = {
  sortableColumns: ['startDate', 'endDate', 'type', 'status', 'createdAt'],
  filterableColumns: {
    type: [FilterOperator.EQ],
    status: [FilterOperator.EQ],
    'customer.id': [FilterOperator.EQ],
  },
  relations: ['customer'],
  defaultSortBy: [['createdAt', 'DESC']],
};

@Injectable()
export class SubscriptionsService extends DBService<Subscription, CreateSubscriptionDto, UpdateSubscriptionDto> {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
  ) {
    super(subscriptionRepository, SUBSCRIPTION_PAGINATION_CONFIG);
  }
}
