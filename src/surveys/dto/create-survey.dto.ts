import { CreateAnswersDto } from './create-answers.dto';

export class CreateSurveyDto extends CreateAnswersDto {
  user: {
    id: string;
  };
}
