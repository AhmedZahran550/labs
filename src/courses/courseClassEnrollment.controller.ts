import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { CourseClassEnrollmentService } from './courseClassEnrollment.service';
import { Roles } from 'src/auth/decorator';
import { Role } from '../auth/auth.model';
import { AuthUser } from 'src/auth/decorator';
import { UserDto } from '../common/models/user.model';

@Controller('courses/:courseId/classes')
@Roles(Role.INSTRUCTOR)
export class CourseClassEnrollmentController {
  constructor(private readonly courseClassEnrollmentService: CourseClassEnrollmentService) {}

  @Post(':classId')
  async enrollClass(
    @Param('courseId') courseId: string,
    @Param('classId') classId: string,
  ) {
    return this.courseClassEnrollmentService.enrollClass(courseId, classId);
  }

  @Delete(':classId')
  async removeClass(
    @Param('courseId') courseId: string,
    @Param('classId') classId: string,
    @AuthUser() user: UserDto
  ) {
    return this.courseClassEnrollmentService.removeClass(courseId, classId, user);
  }

  @Get()
  async getClasses(
    @Param('courseId') courseId: string,
  ) {
    return this.courseClassEnrollmentService.getClassesUnderCourse(courseId);
  }
}
