import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ForbiddenException } from '@nestjs/common';
import { CourseLabPostQuizService } from './course-lab-post-quiz.service';
import { Role } from '../../auth/auth.model';
import { AuthUser, Roles } from '../../auth/decorator';
import { PostQuizQuestion } from '../../experiments/entities/experiment.entity';
import { UserDto } from '../../common/models/user.model';
import { ApiOptionsDto } from '../../experiments/dto/api-options.dto';
import { AddBulkPostquizDto } from './dto/create-labPostQuiz.dto';
import { AnyValidBody } from '../../common/decorators/anyValidBody.decorator';

@Controller('courses/:courseId/labs/:labId/postquiz')
@Roles(Role.ADMIN, Role.INSTRUCTOR)
export class CourseLabPostQuizController {
  constructor(private readonly courseLabPostQuizService: CourseLabPostQuizService) {}

  @Post()
  create(
    @AuthUser() user: UserDto,
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @Body('questionId') questionId: string,
  ) {
    return this.courseLabPostQuizService.addQuestion(courseId, labId, questionId, user);
  }

  @Post('bulk')
  addBulk(
    @AuthUser() user: UserDto,
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @Body('questionsIds') postQuizQuestionIds: string[],
  ) {
    return this.courseLabPostQuizService.setBulk(courseId, labId, postQuizQuestionIds, user);
  }

  @Get()
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER)
  findAll(
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @AuthUser() user: UserDto,
    @Query() options: ApiOptionsDto,
  ) {
    return this.courseLabPostQuizService.findAllLabPostquiz(courseId, labId, user, options);
  }

  @Get(':id')
  findOne(@Param('courseId') courseId: string, @Param('labId') labId: string, @Param('id') id: string) {
    return this.courseLabPostQuizService.findOneQuestion(courseId, labId, id);
  }

  @Delete(':id')
  remove(@Param('courseId') courseId: string, @Param('labId') labId: string, @Param('id') id: string) {
    return this.courseLabPostQuizService.remove(courseId, labId, id);
  }
}
