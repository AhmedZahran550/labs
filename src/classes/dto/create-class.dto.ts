import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { CreateClassAssignmentDto } from './create-class-assignment.dto'; // Adjust the import path as needed

export class CreateClassDto {
  id: string;

  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsNumber()
  @IsOptional()
  term: number;

  @IsString()
  @IsOptional()
  code: string;

  @IsNumber()
  @IsOptional()
  year: number;

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(100)
  students: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateClassAssignmentDto)
  assignments?: CreateClassAssignmentDto[];
}
