import { CreateAnswersDto } from './create-answers.dto';

export class CreateSurveyDto extends CreateAnswersDto {
  id?:string ;
  user: {
    id: string;
  };
}
