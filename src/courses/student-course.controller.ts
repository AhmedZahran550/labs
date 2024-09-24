import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Paginate, QueryOptions } from '../database/query-options';
import { StudentCoursesService } from './student-course.service';
import { Role } from '../auth/auth.model';
import { checkAccess } from '@common/auth-utils';
import { UserDto } from '@common/models/user.model';
import { CreateUserToCoursesEnrollmentDto } from './dto/create-userToCoursesEnrollment.dto';
import { ExercisesService } from 'src/exercises/exercises.service';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';

@Controller('students/:studentId/courses')
@Roles(Role.LEARNER)
export class StudentCoursesController {
  constructor(
    private readonly studentCoursesService: StudentCoursesService,
    private readonly exerciseService: ExercisesService,
  ) {}

  @Get()
  @Roles(Role.LEARNER, Role.INSTRUCTOR)
  async findAll(@Param('studentId') userId: string, @Paginate() query: QueryOptions<StudentCourse>, @AuthUser() user: UserDto) {
    // TODO check authorization for both student and teacher
    // checkAccess(user, { userId });
    query.filter = { ...query.filter, userId };
    return this.studentCoursesService.findAll(query);
  }

  @Get(':courseId')
  async findOne(@Param('studentId') userId: string, @Param('courseId') courseId: string, @AuthUser() user: UserDto) {
    checkAccess(user, { userId });
    const course = await this.studentCoursesService.findOne(userId, courseId);
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    return course;
  }

  @Get(':courseId/scores')
  async getScores(@Param('studentId') userId: string, @Param('courseId') courseId: string, @AuthUser() user: UserDto) {
    checkAccess(user, { userId });
    const scores = await this.exerciseService.getAllScores({
      studentCourse: { user: { id: user.id }, course: { id: courseId } },
    });
    return scores;
  }

  @Roles(Role.INSTRUCTOR)
  @Post('bulk')
  async enrollUserInCourses(
    @Param('studentId') studentId: string,
    @Body() createUserToCourseEnrollmentDto: CreateUserToCoursesEnrollmentDto,
  ) {
    return this.studentCoursesService.enrollUserInCourses(studentId, createUserToCourseEnrollmentDto.courseIds);
  }

  @Roles(Role.INSTRUCTOR)
  @Delete('bulk')
  async removeUserFromCourses(
    @Param('studentId') studentId: string,
    @Body() createUserToCourseEnrollmentDto: CreateUserToCoursesEnrollmentDto,
  ) {
    return this.studentCoursesService.removeUserFromCourses(studentId, createUserToCourseEnrollmentDto.courseIds);
  }
}
