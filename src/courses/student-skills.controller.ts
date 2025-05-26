import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Paginate, QueryOptions } from '../database/query-options';
import { CoursesService } from './courses.service';
import { Role } from '../auth/auth.model';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { checkAccess } from '@common/auth-utils';
import { UserDto } from '@common/models/user.model';
import { isDate } from 'class-validator';
import { Course } from 'src/database/entities/course.entity';
import { AddSkillsToCourseDto } from './dto/add-skill-to-course.dto';

@Controller('students/:studentId/skills')
@Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LMS_ADMIN)
export class StudentSkillsController {
  constructor(private readonly coursesService: CoursesService) {}

  @Get()
  async getSkillsSummaryForUser(@Param('studentId') studentId: string) {
    return this.coursesService.getSkillSummaryByUser(studentId);
  }
}
