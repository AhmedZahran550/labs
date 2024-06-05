import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsDate, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Experiment } from 'src/experiments/entities/experiment.entity';

export class CreateUserDto {
  @IsString()
  id: string;
}
export class CreateCustomerDto {
  id: string;
  @IsString()
  name: string;
  experiment: Partial<Experiment>;
  @IsString()
  vCode: string;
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
  maxConcurrentUsers: number;
  @IsNumber()
  maxUsers: number;
  @IsNumber()
  maxConcurrentSessionsPerUser: number;
  @IsBoolean()
  allowConcurrentLogin: boolean = false;
  @IsString()
  country: string;
  email: string;
  phoneNumber: string;

  // Define the user object with the id property
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateUserDto)
  user: CreateUserDto;

  @IsOptional()
  @IsBoolean()
  disabled?: boolean;

  expireAt?: Date;

  @IsOptional()
  @IsString()
  type?:string;
}
