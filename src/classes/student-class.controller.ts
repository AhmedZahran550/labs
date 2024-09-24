import { Controller, Post, Delete, Body, Param, Get } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { UpdateClassDto } from './dto/update-class.dto';
import { CreateUserToClassesEnrollmentDto } from './dto/create-userToClassesEnrollment.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { UserDto } from '@common/models/user.model';

@Controller('students/:studentId/classes')
@Roles(Role.INSTRUCTOR, Role.LMS_ADMIN)
export class StudentClassesController {
  constructor(private readonly classesService: ClassesService) {}

  // Add student to multiple classes
  @Post('bulk')
  async addStudentToClasses(
    @Param('studentId') studentId: string,
    @Body() createUserToClassEnrollmentDto: CreateUserToClassesEnrollmentDto,
    @AuthUser() user: UserDto,
  ) {
    const { classIds } = createUserToClassEnrollmentDto;
    return this.classesService.addStudentToClasses(studentId, classIds, user);
  }

  @Post('bulk/complete') //Use this to add student to class and all course and assignment under this class
  async addStudentToClassesComplete(
    @Param('studentId') studentId: string,
    @Body() createUserToClassEnrollmentDto: CreateUserToClassesEnrollmentDto,
    @AuthUser() user: UserDto,
  ) {
    const { classIds } = createUserToClassEnrollmentDto;
    return this.classesService.addStudentToClassesComplete(studentId, classIds, user);
  }

  // Remove student from multiple classes
  @Delete('bulk')
  async removeStudentFromClasses(
    @Param('studentId') studentId: string,
    @Body() createUserToClassEnrollmentDto: CreateUserToClassesEnrollmentDto,
    @AuthUser() user: UserDto,
  ) {
    const { classIds } = createUserToClassEnrollmentDto;
    return this.classesService.removeStudentFromClasses(studentId, classIds, user);
  }

  @Get()
  findAll(@Param('studentId') studentId: string) {
    return this.classesService.findClassesByStudentId(studentId);
  }
}
