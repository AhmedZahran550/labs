import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

class Filter {
  @IsNotEmpty()
  @IsString()
  path: string;

  @IsOptional()
  value: any;
}
export class CreateQueryDto {
  id: string;
  @IsNotEmpty()
  @IsString()
  sql: string;

  @IsNotEmpty()
  @IsArray()
  where: string[];

  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => Filter)
  variables: Filter[];
}
