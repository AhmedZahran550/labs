import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { CoursesService } from './courses.service';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CoursesLabsService } from './courseLabs.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { CourseLabDto, UpdateCourseLabDto } from './dto/create-CourseLab.dto';
import { UserDto } from 'src/common/models/user.model';
import { User } from 'src/database/entities/user.entity';
import { QueryOptions } from 'src/database/query-options';

@Controller('courses/:courseId/labs')
@Roles(Role.ADMIN, Role.INSTRUCTOR)
export class CourseLabsController {
  constructor(private readonly coursesLabsService: CoursesLabsService) {}

  @Post()
  create(@Body() createCourseDto: CourseLabDto, @Param('courseId') courseId: string, @AuthUser() user: UserDto) {
    return this.coursesLabsService.createCourseLab(courseId, { ...createCourseDto, createdBy: user.id } as any);
  }

  @Get()
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER)
  findAll(@Param('courseId') courseId: string, @Paginate() query: QueryOptions, @AuthUser() user: UserDto) {
    // query.filter = { ...query.filter, "course.id": courseId, "course.createdBy": user.id };
    return this.coursesLabsService.findAll({ ...query, where: { course: { id: courseId } } });
  }

  @Get(':labId')
  findOne(@Param('courseId') courseId: string, @Param('labId') labId: string) {
    return this.coursesLabsService.findOne(labId, {
      where: { course: { id: courseId } },
      relations: ['course', 'lab'],
    });
  }

  @Patch(':id')
  update(@Param('courseId') courseId: string, @Param('id') id: string, @Body() updateCourseDto: UpdateCourseLabDto) {
    return this.coursesLabsService.UpdateCourseLab(courseId, id, updateCourseDto);
  }

  @Delete(':id')
  remove(@Param('id') labId: string, @Param('courseId') courseId: string) {
    return this.coursesLabsService.deleteCourseLab(labId, courseId);
  }

  @Post('all-experiments')
  async addCustomerLabsToCourse(@Param('courseId') courseId: string, @AuthUser() user: UserDto) {
    return this.coursesLabsService.addCustomerLabsToCourse(courseId, user.id, user.customer.id);
  }
}
