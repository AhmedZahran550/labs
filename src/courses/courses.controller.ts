import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { Roles } from 'src/auth/decorator';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CourseLabsService } from './courseLabs.service';

@Controller('courses')
@Roles(Role.ADMIN)
export class CoursesController {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly courseLabsService: CourseLabsService,
  ) {}

  @Post()
  create(@Body() createCourseDto: CreateCourseDto) {
    return this.coursesService.create(createCourseDto);
  }

  @Get()
  findAll() {
    return this.coursesService.findAll();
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
    return this.coursesService.remove(id);
  }

  @Patch(':courseId/extend-labs-enddate')
  extendLabsEndDate(@Param('courseId') courseId: string, @Body() updateCourseDto: UpdateCourseDto) {
    return this.courseLabsService.extendLabsEndDate(courseId, updateCourseDto.startDate, updateCourseDto.endDate);
  }
}
