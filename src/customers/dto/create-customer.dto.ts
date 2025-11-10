import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Experiment } from '../../experiments/entities/experiment.entity';

export class CreateUserDto {
  @IsString()
  id: string;
}
export enum CustomerType {
  UNIVERSITY = 'UNIVERSITY',
  SCHOOL = 'SCHOOL',
  GOVERNMENT = 'GOVERNMENT',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  OTHER = 'OTHER',
  DEMO = 'demo',
}
export class CreateCustomerDto {
  @IsString()
  @IsOptional()
  id: string;

  @IsString()
  name: string;

  @ValidateNested()
  @Type(() => Experiment)
  experiment: Partial<Experiment>;

  @IsOptional()
  @IsString()
  vCode: string;

  @IsOptional()
  @IsString()
  requestedBy: string;

  @ValidateNested({ each: true })
  @Type(() => PartialType(Experiment))
  experimentOptions?: Partial<Experiment>;

  @ValidateNested({ each: true })
  @Type(() => PartialType(Experiment))
  customerOptions?: Partial<Experiment>;

  @IsArray()
  @IsOptional()
  usersIds: string[];
  @IsNumber()
  maxConcurrentUsers: number = 0; // Default value of 0

  @IsNumber()
  maxUsers: number = 0; // Default value of 0

  @IsNumber()
  @Min(1)
  @Max(4)
  numberOfTerms: number = 2; // Default value of 2

  @IsNumber()
  maxConcurrentSessionsPerUser: number = 0; // Default value of 0

  @IsBoolean()
  allowConcurrentLogin: boolean = false;

  @IsString()
  country: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateUserDto)
  user: CreateUserDto;

  @IsOptional()
  @IsBoolean()
  disabled?: boolean;

  @IsOptional()
  @IsDate()
  expireAt?: Date;

  @IsString()
  @IsEnum(CustomerType, { each: true })
  type: CustomerType;
}
