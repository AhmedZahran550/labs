import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateAnswersDto } from './dto/create-answers.dto';
import { CreateSurveyDto } from './dto/create-survey.dto';
import { UpdateSurveyDto } from './dto/update-survey.dto';
import { Surveys } from 'src/database/entities/surveys.entity';
import { DBService } from 'src/database/db.service';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryConfig } from 'src/database/query-options';

export const Surveys_PAGINATION_CONFIG: QueryConfig<Surveys> = {
  sortableColumns: ['createdAt'],
  defaultSortBy: [['createdAt', 'ASC']],
  relations: ['user', 'experiment'],
  loadEagerRelations: true,
  select: ['id', 'createdBy', 'createdAt', 'deletedAt', 'answers', 'experiment.id', 'user.id'],
};
@Injectable()
export class SurveysService extends DBService<Surveys, CreateSurveyDto, UpdateSurveyDto> {
  constructor(
    @InjectRepository(Surveys)
    private surveysRepository: Repository<Surveys>,
  ) {
    super(surveysRepository, Surveys_PAGINATION_CONFIG);
  }
  // async addAnswers(id: string, answersDto: CreateAnswersDto) {
  //   await this.set(id, answersDto);
  // }
}
