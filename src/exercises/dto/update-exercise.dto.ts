import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString } from 'class-validator';
import { ExerciseDto } from './put-exercise.dto';

export class UpdateExerciseDto extends PartialType(ExerciseDto) {
  @IsOptional()
  @IsString()
  closeMode: string;
}
