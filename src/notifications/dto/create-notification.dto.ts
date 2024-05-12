import { IsBoolean, IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { User } from '../../auth/entities/user.entity';
import { UserCustomer } from 'src/auth/dto/create-user.dto';

export enum NotificationStatus {
  OPENED = 'opened',
  NEW = 'new',
  // Add other statuses as needed
}
export class CreateNotificationDto {
  @IsString()
  @IsOptional()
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
  user?: Partial<User>;

  @IsObject()
  @IsOptional()
  customer?: UserCustomer;
}
