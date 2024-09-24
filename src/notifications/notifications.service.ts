import { Injectable } from '@nestjs/common';
import { CreateNotificationDto, NotificationStatus } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { FirestoreService } from '../common/firestore.service';
import { APIOptions } from '../common/api.options';
import { DBService } from 'src/database/db.service';
import { Notification } from 'src/database/entities/notification.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueryConfig } from 'src/database/query-options';
import { FilterOperator } from 'nestjs-paginate';

export const NOTIFICATION_PAGINATION_CONFIG: QueryConfig<Notification> = {
  sortableColumns: ['createdAt'],
  filterableColumns: {
    createdBy: [FilterOperator.EQ],
    status: [FilterOperator.EQ],
  },
  defaultSortBy: [['createdAt', 'DESC']], // Default sorting by createdAt in descending order
};
@Injectable()
export class NotificationsService extends DBService<Notification, CreateNotificationDto, UpdateNotificationDto> {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {
    super(notificationRepository, NOTIFICATION_PAGINATION_CONFIG);
  }
  create(createDto: Omit<CreateNotificationDto, 'id'>) {
    return super.create({ ...createDto, status: NotificationStatus.NEW });
  }
}
