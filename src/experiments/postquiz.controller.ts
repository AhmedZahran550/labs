import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { PostquizService } from './postquiz.service';
import { PostQuizQuestion } from './entities/experiment.entity';

@Controller('experiments/:id/postquiz')
@Roles(Role.ADMIN)
export class PostquizController {
  constructor(private readonly postquizService: PostquizService) {}

  @Get()
  @Roles(Role.LEARNER, Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  async findAll(
    @Param('id') expId: string
  ) {
    return await this.postquizService.findAll(expId);
  }

  @Post()
  add(@Param('id') expId: string, @Body() question: PostQuizQuestion) {
    return this.postquizService.add(expId, question);
  }

  @Post('bulk')
  addBulk(@Param('id') expId: string, @Body() questions: PostQuizQuestion[]) {
    return this.postquizService.addBulk(expId, questions);
  }
}
