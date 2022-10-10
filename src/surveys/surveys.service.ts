import { FirebaseService } from '@common/firebase.service';
import { Injectable } from '@nestjs/common';
import { CreateAnswersDto } from './dto/create-answers.dto';
import { CreateSurveyDto } from './dto/create-survey.dto';
import { UpdateSurveyDto } from './dto/update-survey.dto';

const SURVEYS = 'surveys';
@Injectable()
export class SurveysService extends FirebaseService<
  CreateSurveyDto,
  UpdateSurveyDto
> {
  constructor() {
    super(SURVEYS);
  }
  async addAnswers(id: string, answersDto: CreateAnswersDto) {
    await this.update(id, answersDto);
  }
}
