import { AnyValidBody } from '@decorators/anyValidBody.decorator';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Put } from '@nestjs/common';
import { CreateGroupDto } from 'src/customers/dto/create-group.dto';
import { UpdateGroupDto } from 'src/customers/dto/update-group.dto';
import { ExercisesService } from 'src/exercises/exercises.service';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { User } from '../auth/entities/user.entity';
import { CoursesService } from './courses.service';
import { CourseLabsService } from './courseLabs.service';
import { CourseGroupsService } from './courseGroups.service';

@Controller('courses/:courseId/groups/:groupId')
@Roles(Role.INSTRUCTOR, Role.ADMIN)
export class CourseGroupsController {
  constructor(private readonly courseGroupsService: CourseGroupsService) {}

//   @Get(':groupId')
//   @UseNotFoundInterceptor()
//   findOne(@Param('courseId') courseId: string, @Param('groupId') groupId: string) {
//     return this.courseGroupsService.findOne(courseId, groupId);
//   }

//   @Get()
//   findAll(@Param('courseId') courseId: string) {
//     return this.courseGroupsService.findAll(courseId);
//   }

  @Post()
  async addGroupToCourse(
    @Param('courseId') courseId: string,
    @Param('groupId') groupId: string,
  ) {
    await this.courseGroupsService.set(courseId, groupId);
  }
  catch(error) {
    console.error(error);
    throw error;
  }

  @Patch(':userId')
  async patchUsers(
    @Param('courseId') courseId: string,
    @Param('userId') userId: string,
    @Body() updateCourseUserDto: UpdateGroupDto,
  ) {
    try {
      await this.courseGroupsService.patch(courseId, userId, updateCourseUserDto);
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  @Delete(':userId')
  async deleteLab(@Param('courseId') courseId: string, @Param('userId') userId: string, @AuthUser() user: User) {
    try {
      await this.courseGroupsService.delete(courseId, userId);
      return { message: 'User deleted successfully' };
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}