import { PartialType } from '@nestjs/mapped-types';
import { CreateClassAssignmentDto, TimeRef } from './create-class-assignment.dto';
import { IsOptional, IsDate, ValidateNested } from 'class-validator';
import { Modes, Accessibility, Programming, ExperimentOptions } from 'src/courses/dto/create-course.dto'; // Import the types
import { Type } from 'class-transformer';

export class UpdateClassAssignmentDto extends PartialType(CreateClassAssignmentDto) {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @IsOptional()
  @ValidateNested()
  @Type(() => TimeRef)
  timeRef?: TimeRef;

  @IsOptional()
  @ValidateNested()
  @Type(() => ExperimentOptions)
  experimentOptions?: ExperimentOptions;
}
