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

@Controller('users/:userId/courses')
@Roles(Role.INSTRUCTOR)
export class UserCoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  create(@Param('userId') userId: string, @Body() createCourseDto: CreateCourseDto, @AuthUser() user: UserDto) {
    checkAccess(user, {
      userId,
    });
    return this.coursesService.create({ ...createCourseDto, createdBy: user.id } as any);
  }

  // New endpoint to create course_skill records
  @Post(':courseId/skills/bulk')
  async addSkillsToCourse(
    @Param('courseId') courseId: string,
    @Body() addSkillsToCourseDto: AddSkillsToCourseDto,
    @AuthUser() user: UserDto,
  ) {
    return this.coursesService.addSkillsToCourse(courseId, addSkillsToCourseDto, user);
  }

  @Patch(':courseId')
  async update(
    @Param('userId') userId: string,
    @Param('courseId') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
    @AuthUser() user: UserDto,
  ) {
    checkAccess(user, { userId });
    return this.coursesService.update(id, updateCourseDto, {
      findOrFail: true,
      where: {
        createdBy: user.id,
      },
    });
  }

  // @Get()
  // @Roles(Role.INSTRUCTOR, Role.LMS_ADMIN)
  // async findAll(@Param('userId') userId: string, @Paginate() query: QueryOptions, @AuthUser() user: UserDto) {
  //   checkAccess(user, { userId });

  //   if (user.roles.includes(Role.LMS_ADMIN)) {
  //     const customerId = user.customer.id;
  //     return this.coursesService.findCoursesByCustomer(customerId, query);
  //   }

  //   return this.coursesService.findAll({
  //     ...query,
  //     filter: {
  //       createdBy: userId,
  //       courseType: 'course',
  //     },
  //   });
  // }

  @Get()
  @Roles(Role.INSTRUCTOR, Role.LMS_ADMIN)
  async findAll(@Param('userId') userId: string, @Paginate() query: QueryOptions<Course>, @AuthUser() user: UserDto) {
    checkAccess(user, { userId });

    if (user.roles.includes(Role.LMS_ADMIN)) {
      const customerId = user.customer.id;
      return this.coursesService.findCoursesByCustomer(customerId, query);
    }

    return this.coursesService.findAllWithStats({
      ...query,
      filter: {
        userId,
        courseType: 'course',
      },
    });
  }

  @Get(':courseId')
  async findOne(@Param('userId') userId: string, @Param('courseId') courseId: string, @AuthUser() user: UserDto) {
    checkAccess(user, {
      userId,
    });
    const course = await this.coursesService.findOne(courseId, {
      findOrFail: true,
      where: {
        createdBy: userId,
        courseType: 'course',
      },
    });
    // if (course.createdBy !== userId) {
    //   throw new ForbiddenException('You are not allowed to view this course');
    // }
    return course;
  }

  // New endpoint to get all skills under a course
  @Get(':courseId/skills')
  async getSkillsByCourse(
    @Param('userId') userId: string,
    @Param('courseId') courseId: string,
    @AuthUser() user: UserDto,
  ) {
    checkAccess(user, {
      userId,
    });
    return this.coursesService.getSkillsByCourse(courseId);
  }

  @Delete(':courseId')
  async remove(@Param('userId') userId: string, @Param('courseId') id: string, @AuthUser() user: UserDto) {
    checkAccess(user, { userId });
    return await this.coursesService.delete(id, {
      where: {
        createdBy: userId,
      },
    });
  }
}
