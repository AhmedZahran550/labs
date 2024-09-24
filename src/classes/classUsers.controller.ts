import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, ForbiddenException } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { ClassesService } from './classes.service';
import { UpdateClassDto } from './dto/update-class.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { UserDto } from '@common/models/user.model';

@Controller('classes/:classId/students')
@Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LMS_ADMIN)
export class ClassUsersController {
  constructor(private readonly classesService: ClassesService) {}

  //get users under class
  @Get()
  findUsersUnderClass(@Param('classId') id: string) {
    return this.classesService.findUsersUnderClass(id);
  }

  // add users to the class
  @Post('bulk')
  async addClassUsers(
    @Param('classId') classId: string,
    @Body() updateClassDto: UpdateClassDto,
    @AuthUser() user: UserDto,
  ) {
    // Fetch the class to verify the instructor's permissions
    const classEntity = await this.classesService.findOne(classId);

    // If the user is an Instructor, ensure they are the creator of the class
    if (user.roles.includes(Role.INSTRUCTOR) && classEntity.createdBy !== user.id) {
      throw new ForbiddenException('You do not have permission to add students to this class.');
    }

    // Proceed to add students if permission checks pass
    return this.classesService.addClassUsers(classId, updateClassDto.students, user);
  }

  @Post('bulk/complete') //Use this to add student to class and all course and assignment under this class
  addClassUsersComplete(
    @Param('classId') id: string,
    @Body() updateClassDto: UpdateClassDto,
    @AuthUser() user: UserDto,
  ) {
    return this.classesService.addClassUsersComplete(id, updateClassDto.students, user);
  }

  // Delete multiple users from class
  @Delete('bulk')
  async removeClassUsers(
    @Param('classId') classId: string,
    @Body() updateClassDto: UpdateClassDto,
    @AuthUser() user: UserDto,
  ) {
    // Fetch the class to verify the instructor's permissions
    const classEntity = await this.classesService.findOne(classId);

    // If the user is an Instructor, ensure they are the creator of the class
    if (user.roles.includes(Role.INSTRUCTOR) && classEntity.createdBy !== user.id) {
      throw new ForbiddenException('You do not have permission to remove students from this class.');
    }

    try {
      await this.classesService.removeClassUsers(classId, updateClassDto.students);
      return { message: 'Students removed successfully' };
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}
