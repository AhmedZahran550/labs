import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { CourseEnrollmentService } from './courseEnrollment.service';
import { CreateEnrollmentDto } from './dto/create-courseEnrollment.dto';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { UserDto } from '../common/models/user.model';
import { QueryOptions } from '../database/query-options';

@Controller('courses/:courseId/enrollments')
@Roles(Role.INSTRUCTOR)
export class CourseEnrollmentController {
  constructor(private readonly courseEnrollmentService: CourseEnrollmentService) {}

  @Post()
  async enrollUsers(
    @Param('courseId') courseId: string,
    @Body() createEnrollmentDto: CreateEnrollmentDto
  ) {
    // TODO validate that the courseId under the instructor and the users under the same customer of the instructor
    return this.courseEnrollmentService.enrollUsers(courseId, createEnrollmentDto.userIds);
  }

  @Delete()
  async removeUsers(
    @Param('courseId') courseId: string,
    @Body() removeEnrollmentDto: CreateEnrollmentDto,
    @AuthUser() user: UserDto
  ) {
    return this.courseEnrollmentService.removeUsers(courseId, removeEnrollmentDto.userIds, user);
  }

  // New route to get all students in a course
  @Get()
  async getAll(@Param('courseId') courseId: string) {
    return this.courseEnrollmentService.getEnrolledUsers(courseId);
  }
}
