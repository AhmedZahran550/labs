import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { SubscriptionStatus, SubscriptionType } from 'src/database/entities/subscription.entity';

class CustomerRelationDto {
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class CreateSubscriptionDto {
  @IsEnum(SubscriptionType)
  @IsNotEmpty()
  type: SubscriptionType;

  @IsEnum(SubscriptionStatus)
  @IsOptional()
  status?: SubscriptionStatus;

  @IsDateString()
  @IsNotEmpty()
  startDate: Date;

  @IsDateString()
  @IsNotEmpty()
  endDate: Date;

  @IsNotEmpty()
  @ValidateNested()
  @Type(() => CustomerRelationDto)
  customer: CustomerRelationDto;

  createdBy: string;
}
