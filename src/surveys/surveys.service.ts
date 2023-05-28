import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateAnswersDto } from './dto/create-answers.dto';
import { CreateSurveyDto } from './dto/create-survey.dto';
import { UpdateSurveyDto } from './dto/update-survey.dto';

const SURVEYS = 'surveys';
@Injectable()
export class SurveysService extends FirestoreService<
  CreateSurveyDto,
  UpdateSurveyDto
> {
  constructor() {
    super(SURVEYS);
  }
  // async addAnswers(id: string, answersDto: CreateAnswersDto) {
  //   await this.set(id, answersDto);
  // }
}
