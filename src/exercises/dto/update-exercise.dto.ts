import { PartialType } from '@nestjs/mapped-types';
import { ExerciseDto } from './put-exercise.dto';

export class UpdateExerciseDto extends PartialType(ExerciseDto) {}
