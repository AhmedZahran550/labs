import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class SurveyAnswer {
  @IsString()
  questionId: string;
  @IsNumber()
  @Min(1)
  @Max(10)
  value: number;
}
export class CreateAnswersDto {
  @IsString()
  experimentId: string;
  @ValidateNested()
  @Type(() => SurveyAnswer)
  @IsArray()
  answers: SurveyAnswer;
  user?: {
    id: string;
  };
}
