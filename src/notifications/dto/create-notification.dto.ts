import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';
import { User } from '../../auth/entities/user.entity';

export class CreateNotificationDto {
  @IsString()
  @IsOptional()
  id?: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  opened?: boolean = false; // Default value is set to `false`

  @IsOptional()
  @IsString()
  url?: string;

  @IsObject()
  @IsOptional()
  user:Partial<User>

}
