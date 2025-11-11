import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum SubscriptionType {
  FREE_TRIAL = 'free_trail',
  DEMO = 'demo',
  FREE_PLAN = 'freePlan',
  PRO_PLAN = 'pro-plan',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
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
}
