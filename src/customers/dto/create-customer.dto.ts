import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Experiment } from 'src/experiments/entities/experiment.entity';
import { PartialType } from '@nestjs/mapped-types';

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

  @IsArray()
  @IsOptional()
  usersIds:string[];
  @IsNumber()
  maxConcurrentUsers: number;
  @IsNumber()
  maxUsers: number;
  @IsBoolean()
  allowConcurrentLogin: Boolean = false;
}
