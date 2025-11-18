import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { UserDto } from 'src/common/models/user.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { QueryOptions } from 'src/database/query-options';

@Controller('classes')
@Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LMS_ADMIN)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  create(@Body() createClassDto: CreateClassDto, @AuthUser() user: UserDto) {
    return this.classesService.createClass(createClassDto, user);
  }

  @Get()
  findAll(@Paginate() query: QueryOptions, @AuthUser() user: UserDto) {
    query.filter = { ...query.filter };
    return this.classesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.classesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateClassDto) {
    return this.classesService.update(id, { ...updateCourseDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.classesService.delete(id);
  }
}
