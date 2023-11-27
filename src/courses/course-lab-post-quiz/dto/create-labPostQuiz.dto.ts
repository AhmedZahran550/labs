import { IsArray } from 'class-validator';
import { PostQuizQuestion } from '../../../experiments/entities/experiment.entity';
import { Type } from 'class-transformer';

export class AddBulkPostquizDto {
  @IsArray()
  @Type(() => PostQuizQuestion)
  question: PostQuizQuestion[];
}
