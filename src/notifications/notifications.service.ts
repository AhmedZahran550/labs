import { Injectable } from '@nestjs/common';
import { CreateNotificationDto, NotificationStatus } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { FirestoreService } from '../common/firestore.service';
import { APIOptions } from '../common/api.options';

const NOTIFICATIONS = 'notifications';
@Injectable()
export class NotificationsService extends FirestoreService<
  CreateNotificationDto,
  UpdateNotificationDto
> {
  constructor() {
    super(NOTIFICATIONS);
  }
  create(createDto: Omit<CreateNotificationDto, 'id'>, options?: APIOptions) {
    return super.create({ ...createDto, status: NotificationStatus.NEW }, options);
  }
}
