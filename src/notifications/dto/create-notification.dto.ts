import { IsBoolean, IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { UserDto } from '../../common/models/user.model';
import { UserCustomer } from 'src/auth/dto/create-user.dto';
import { NotificationType } from 'src/database/entities/notification.entity';

export enum NotificationStatus {
  OPENED = 'opened',
  NEW = 'new',
  // Add other statuses as needed
}
export class CreateNotificationDto {

  id?: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsEnum(NotificationStatus)
  @IsString()
  status?: NotificationStatus; // Default value is set to `false`

  @IsOptional()
  @IsString()
  url?: string;

  @IsObject()
  @IsOptional()
  user?: Partial<UserDto>;

  @IsEnum(NotificationType)
  @IsString()
  type?: NotificationType; // Default value is set to `false`

}
