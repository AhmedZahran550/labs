import { Injectable } from '@nestjs/common';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { FirestoreService } from '../common/firestore.service';

const NOTIFICATIONS = 'notifications';
@Injectable()
export class NotificationsService extends FirestoreService<
  CreateNotificationDto,
  UpdateNotificationDto
> {
  constructor() {
    super(NOTIFICATIONS);
  }
}
