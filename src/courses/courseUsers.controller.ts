import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Put } from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { UserDto } from '../common/models/user.model';
import { CourseUsersService } from './courseUsers.service';
import { UpdateCourseDto } from './dto/update-course.dto';

@Controller('courses/:courseId/users')
@Roles(Role.INSTRUCTOR, Role.ADMIN)
export class CourseUsersController {
  constructor(private readonly courseUsersService: CourseUsersService) {}

  // @Get(':userId')
  // @UseNotFoundInterceptor()
  // findOne(@Param('courseId') courseId: string, @Param('userId') userId: string) {
  //   return this.courseUsersService.findOne(courseId, userId);
  // }

  @Get()
  findAll(@Param('courseId') courseId: string) {
    return this.courseUsersService.findAll(courseId);
  }

  @Patch()
  async addCourseUsers(@Param('courseId') courseId: string, @Body() data: UpdateCourseDto) {
    try {
      await this.courseUsersService.addUsers(courseId, data.usersIds);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  @Delete(':userId')
  async removeCourseUser(
    @Param('courseId') courseId: string,
    @Param('userId') userId: string,
    @AuthUser() user: UserDto,
  ) {
    try {
      await this.courseUsersService.removeCourseUser(courseId, userId);
      return { message: 'User removed successfully' };
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}
