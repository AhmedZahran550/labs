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
import { CustomerType } from 'src/database/entities/customer.entity';

export class CreateUserDto {
  @IsString()
  id: string;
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

  @IsOptional()
  @IsNumber()
  maxConcurrentUsers: number; // Default value of 0

  @IsNumber()
  @IsOptional()
  maxUsers: number; // Default value of 0

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(4)
  numberOfTerms: number; // Default value of 2

  @IsNumber()
  @IsOptional()
  maxConcurrentSessionsPerUser: number; // Default value of 0

  @IsOptional()
  @IsBoolean()
  allowConcurrentLogin: boolean;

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
