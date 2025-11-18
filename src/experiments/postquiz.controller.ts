import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { PostQuizQuestion } from './entities/experiment.entity';
import { CreateQuestionDto } from 'src/questions/dto/create-question.dto';
import { QuestionsService } from 'src/questions/questions.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { UserDto } from '@common/models/user.model';
import { In } from 'typeorm';
import { QueryOptions } from 'src/database/query-options';

export const systemAdminQuestions = 'NrjR9qz8701t8pLvH22h';
@Controller('experiments/:id/postquiz')
@Roles(Role.ADMIN)
export class PostquizController {
  constructor(private readonly questionService: QuestionsService) {}

  @Get()
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  async findAll(@Param('id') expId: string, @Paginate() query: QueryOptions, @AuthUser() user: UserDto) {
    return await this.questionService.findAll({
      ...query,
      where: { lab: { id: expId }, customer: { id: In([user.id, systemAdminQuestions]) } },
    });
  }

  @Post()
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  add(@Param('id') expId: string, @Body() question: CreateQuestionDto, @AuthUser() user: UserDto) {
    delete question.expId;
    return this.questionService.add(expId, question, user);
  }

  @Post('bulk')
  addBulk(@Param('id') expId: string, @Body() questions: CreateQuestionDto[], @AuthUser() user: UserDto) {
    return this.questionService.addBulk(questions, user, expId);
  }
}
