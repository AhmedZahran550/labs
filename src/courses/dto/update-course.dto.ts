import { PartialType } from '@nestjs/mapped-types';
import { CreateCourseDto } from './create-course.dto';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class UpdateCourseDto extends PartialType(CreateCourseDto) {
  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  usersIds?: string[];

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  classesIds?: string[];
}
