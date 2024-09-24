import { PartialType } from '@nestjs/mapped-types';
import { IsArray, IsObject, IsOptional } from 'class-validator';
import { CreateCustomerDto } from './create-customer.dto';

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {
  @IsOptional()
  @IsObject()
  experiment?: any;

  @IsOptional()
  @IsArray()
  labs?:string[]

  @IsOptional()
  @IsArray()
  classes?:string[]
}
