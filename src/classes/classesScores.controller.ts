import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { ClassesAssignmentsService } from './classesAssignments.service';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { QueryOptions } from 'src/database/query-options';

@Controller('classes/:classId/scores')
export class ClassScoresController {
  constructor(private readonly classesAssignmentsService: ClassesAssignmentsService) {}

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  @Get()
  async findAll(@Param('classId') classId: string, @Paginate() query: QueryOptions) {
    return this.classesAssignmentsService.getClassScores(classId, query);
  }
}
