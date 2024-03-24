import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { User } from 'src/auth/entities/user.entity';

@Controller('classes')
@Roles(Role.INSTRUCTOR, Role.ADMIN)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  create(@Body() createClassDto: CreateClassDto) {
    return this.classesService.create(createClassDto);
  }

  @Get()
  findAll() {
    return this.classesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.classesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCourseDto: UpdateClassDto) {
    return this.classesService.update(id, { ...updateCourseDto },{serializeObject:true});
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.classesService.remove(id);
  }
}
