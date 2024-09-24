import { Injectable } from '@nestjs/common';
import { firestore } from '../firebase';
import { DocumentData, DocumentSnapshot } from 'firebase-admin/firestore';
import { CourseLabPostQuizService } from '../courses/course-lab-post-quiz/course-lab-post-quiz.service';
import { PostQuizQuestion } from 'src/experiments/entities/experiment.entity';
import { DBService } from 'src/database/db.service';
import { Question } from 'src/database/entities/questions.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserDto } from '@common/models/user.model';
import { CreateQuestionDto } from './dto/create-question.dto';
import { QueryConfig } from 'src/database/query-options';
import { FilterOperator } from 'nestjs-paginate';
export const QUESTIONS_PAGINATION_CONFIG: QueryConfig<Question> = {
  sortableColumns: ['lab.id', 'createdAt'],
  relations:['lab'],
  searchableColumns:['lab.id'],
  filterableColumns: {
    'lab.id': [FilterOperator.EQ],
  },
  defaultSortBy: [['phase', 'ASC']],
};
@Injectable()
export class QuestionsService extends DBService<Question, CreateQuestionDto> {
  constructor(
    @InjectRepository(Question)
    private QuestionsRepository: Repository<Question>,
  ) {
    super(QuestionsRepository);
  }

  async add(experimentId: string, question: CreateQuestionDto, user: UserDto) {
    try {
      return await super.create({
        ...question,
        lab: { id: experimentId },
        customer: { id: user?.customer?.id },
        createdBy: user?.id,
      } as any);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async addBulk(questions: CreateQuestionDto[], user: UserDto, expId?: string) {
    try {
      questions.forEach((q) => {
        return super.create({
          ...q,
          lab: { id: expId ?? q.expId },
          customer: { id: user?.customer?.id },
          createdBy: user.id,
        } as any);
      });
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}
