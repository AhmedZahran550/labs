import { UserDto } from '@common/models/user.model';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString } from 'class-validator';

export class CreateSessionDto {
  id: string;
  @IsString()
  @IsOptional()
  signInIp: string;

  @IsString()
  @IsOptional()
  userAgent: string;
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  lastActiveDate: Date;

  expiry?: number;
  user: UserDto;
}
