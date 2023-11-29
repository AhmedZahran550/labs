import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ForbiddenException,
} from '@nestjs/common';
import { CourseLabPostQuizService } from './course-lab-post-quiz.service';
import { Role } from '../../auth/auth.model';
import { AuthUser, Roles } from '../../auth/decorator';
import { PostQuizQuestion } from '../../experiments/entities/experiment.entity';
import { User } from '../../auth/entities/user.entity';
import { ApiOptionsDto } from '../../experiments/dto/api-options.dto';
import { AddBulkPostquizDto } from './dto/create-labPostQuiz.dto';
import { AnyValidBody } from '../../common/decorators/anyValidBody.decorator';

@Controller('courses/:courseId/labs/:labId/postquiz')
@Roles(Role.ADMIN, Role.INSTRUCTOR)
export class CourseLabPostQuizController {
  constructor(
    private readonly courseLabPostQuizService: CourseLabPostQuizService,
  ) {}

  @Post()
  create(
    @AuthUser() user: User,
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @AnyValidBody() createCourseLabPostQuizDto: PostQuizQuestion,
  ) {
    return this.courseLabPostQuizService.set(
      courseId,
      labId,
      createCourseLabPostQuizDto,
      createCourseLabPostQuizDto.id,
    );
  }

  @Post('bulk')
  addBulk(
    @AuthUser() user: User,
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @Body() postQuizQuestions: AddBulkPostquizDto,
  ) {
    return this.courseLabPostQuizService.setBulk(
      courseId,
      labId,
      postQuizQuestions.data,
    );
  }

  @Get()
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER)
  findAll(
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @Query() options: ApiOptionsDto,
  ) {
    return this.courseLabPostQuizService.findAll(courseId, labId, options);
  }

  @Get(':id')
  findOne(
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @Param('id') id: string,
  ) {
    return this.courseLabPostQuizService.findOne(courseId, labId, id);
  }

  @Patch(':id')
  update(
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @Param('id') id: string,
    @AnyValidBody() updateCourseLabPostQuizDto: Partial<PostQuizQuestion>,
  ) {
    return this.courseLabPostQuizService.update(courseId, labId, id, {
      ...updateCourseLabPostQuizDto,
    });
  }

  @Delete(':id')
  remove(
    @Param('courseId') courseId: string,
    @Param('labId') labId: string,
    @Param('id') id: string,
  ) {
    return this.courseLabPostQuizService.remove(courseId, labId, id);
  }
}
