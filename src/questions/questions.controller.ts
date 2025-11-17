import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { QuestionsService } from './questions.service';
import { PostQuizQuestion } from 'src/experiments/entities/experiment.entity';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { UserDto } from '@common/models/user.model';
import { CreateQuestionDto } from './dto/create-question.dto';
import { QueryOptions } from 'src/database/query-options';

@Controller('questions')
@Roles(Role.ADMIN)
export class QuestionsController {
  constructor(private readonly postquizService: QuestionsService) {}

  @Get()
  async findAll(@Paginate() query: QueryOptions, @Query('labId') labId: string) {
    let where: any;
    if (labId) {
      where = { lab: { id: labId } };
    }
    return await this.postquizService.findAll({ ...query, where });
  }

  @Post()
  async add(@Body() question: CreateQuestionDto, @AuthUser() user: UserDto) {
    return await this.postquizService.create({
      ...question,
      lab: { id: question.expId },
      customer: { id: user?.customer?.id },
      createdBy: user.id,
    } as any);
  }

  @Post('bulk')
  async addBulk(@Body() questions: CreateQuestionDto[], @AuthUser() user: UserDto) {
    return await this.postquizService.addBulk(questions, user);
  }
}
