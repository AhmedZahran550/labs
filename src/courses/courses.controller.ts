import { Body, Controller, Delete, ForbiddenException, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { UserDto } from 'src/common/models/user.model';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CoursesLabsService } from './courseLabs.service';
import { ExercisesService } from 'src/exercises/exercises.service';
import { QueryOptions } from 'src/database/query-options';

@Controller('courses')
@Roles(Role.ADMIN)
export class CoursesController {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly courseLabsService: CoursesLabsService,
    private readonly ExerciseService: ExercisesService,
  ) {}

  @Post()
  create(@Body() createCourseDto: CreateCourseDto, @AuthUser() user: UserDto) {
    return this.coursesService.create({ ...createCourseDto, createdBy: user.id } as any);
  }

  @Get()
  findAll(@Paginate() query: QueryOptions) {
    return this.coursesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.coursesService.update(id, { ...updateCourseDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.coursesService.delete(id);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR)
  @Get(':id/scores')
  getUniqueScores(@Param('id') id: string, @Paginate() query: QueryOptions) {
    return this.ExerciseService.getUniqueScoresPage(query, { studentCourse: { course: { id } } });
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  @Get(':id/exercises')
  async getExercisesForLabAndUser(
    @Param('id') courseId: string,
    @Query('labId') labId: string,
    @Query('userId') userId: string,
    @Paginate() query: QueryOptions,
  ) {
    // Construct the where clause
    const where = {
      studentCourse: {
        course: { id: courseId },
        user: { id: userId },
      },
      courseLab: {
        lab: { id: labId },
      },
    };

    // Call getAllScoresPage directly
    return this.ExerciseService.getAllScoresPage({ ...query, where });
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  @Delete(':id/scores/reset')
  async resetScore(
    @Param('id') courseId: string,
    @Query('userId') userId: string,
    @Query('labId') labId: string,
    @AuthUser() user: UserDto,
  ) {
    const course = await this.coursesService.findOne(courseId);
    if (user.roles.includes(Role.INSTRUCTOR) && course.createdBy !== user.id) {
      throw new ForbiddenException('You do not have permission to reset this score');
    }
    return this.ExerciseService.resetScore(courseId, userId, labId);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  @Get(':id/skills-summary')
  async getSkillsSummaryForUserAndCourse(@Param('id') courseId: string, @Query('userId') userId: string) {
    return this.coursesService.getSkillSummaryByUserAndCourse(userId, courseId);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  @Get(':id/exercises-skills')
  async getSkillsPerExercise(
    @Param('id') courseId: string,
    @Query('userId') userId: string,
    @Query('labId') labId?: string,
  ) {
    return this.coursesService.getSkillsPerExercise(courseId, labId, userId);
  }

  @Patch(':courseId/extend-labs-enddate')
  extendLabsEndDate(@Param('courseId') courseId: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.courseLabsService.extendLabsEndDate(courseId, updateCourseDto.startDate, updateCourseDto.endDate);
  }
}
