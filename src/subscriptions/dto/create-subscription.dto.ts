import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum SubscriptionType {
  FREE_TRIAL = 'FREE_TRIAL',
  DEMO = 'DEMO',
  FREE_PLAN = 'FREE_PLAN',
  PRO_PLAN = 'PRO_PLAN',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
}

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
