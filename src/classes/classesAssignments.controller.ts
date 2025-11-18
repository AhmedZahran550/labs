import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  NotImplementedException,
  Param,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ClassesAssignmentsService } from './classesAssignments.service';
import { CreateClassAssignmentDto } from './dto/create-class-assignment.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { UserDto } from 'src/common/models/user.model';
import { Role } from 'src/auth/auth.model';
import { Paginate, QueryOptions } from '../database/query-options';
import { PaginateQuery } from 'nestjs-paginate';
import { CoursesService } from 'src/courses/courses.service';
import { UpdateCourseDto } from 'src/courses/dto/update-course.dto';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { ClassesService } from './classes.service';
import { UpdateClassAssignmentDto } from './dto/update-class-assignment.dto';

@Controller('classes/:classId/assignments')
@Roles(Role.INSTRUCTOR, Role.LMS_ADMIN)
export class ClassesAssignmentsController {
  constructor(
    private readonly classesAssignmentsService: ClassesAssignmentsService,
    private readonly coursesService: CoursesService,
    private readonly classesService: ClassesService,
  ) {}

  @Post()
  async create(@Param('classId') classId: string, @Body() dto: CreateClassAssignmentDto, @AuthUser() user: UserDto) {
    // Fetch the class to check the creator
    const classEntity = await this.classesService.findOne(classId);

    // If the user is an Instructor, check if they are the creator of the class
    if (user.roles.includes(Role.INSTRUCTOR) && classEntity.createdBy !== user.id) {
      throw new ForbiddenException('You do not have permission to add assignments to this class.');
    }

    // Proceed with assignment creation if the user has permission
    dto.classId = classId;
    return this.classesAssignmentsService.create(dto, user.id);
  }

  @Patch(':assignmentId')
  async update(
    @Param('classId') classId: string,
    @Param('assignmentId') assignmentId: string,
    @Body() updateClassAssignmentDto: UpdateClassAssignmentDto,
    @AuthUser() user: UserDto,
  ) {
    const course = await this.coursesService.findOne(assignmentId);
    if (user.roles.includes(Role.INSTRUCTOR) && course.createdBy !== user.id) {
      throw new ForbiddenException('You do not have permission to update this assignment');
    }

    return this.classesAssignmentsService.updateCourseAndLab(assignmentId, updateClassAssignmentDto);
  }

  @Get()
  async findAll(@Param('classId') classId: string, @Paginate() query: QueryOptions) {
    try {
      return await this.classesAssignmentsService.findAll(classId);
    } catch (error) {
      throw new NotFoundException(error.message);
    }
  }

  @Get(':assignmentId')
  async findOne(@Param('classId') classId: string, @Param('assignmentId') assignmentId: string) {
    try {
      return await this.classesAssignmentsService.findOne(classId, assignmentId);
    } catch (error) {
      throw new NotFoundException(error.message);
    }
  }

  @Delete(':assignmentId')
  async delete(
    @Param('classId') classId: string,
    @Param('assignmentId') assignmentId: string,
    @AuthUser() user: UserDto,
  ) {
    const course = await this.coursesService.findOne(assignmentId);

    if (user.roles.includes(Role.INSTRUCTOR) && course.createdBy !== user.id) {
      throw new ForbiddenException('You do not have permission to delete this assignment');
    }

    return this.coursesService.delete(assignmentId);
  }
}
