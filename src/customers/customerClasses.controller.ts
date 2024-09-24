import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Roles } from 'src/auth/decorator';
import { Role } from '../auth/auth.model';
import { AuthUser } from 'src/auth/decorator';
import { UserDto } from '../common/models/user.model';
import { CreateClassDto } from '../classes/dto/create-class.dto';
import { UpdateClassDto } from '../classes/dto/update-class.dto';
import { ClassesService } from '../classes/classes.service';
import { checkAccess } from '@common/auth-utils';
import { Page, Paginate, QueryOptions } from 'src/database/query-options';
import { Class } from 'src/database/entities/class.entity';

@Controller('customers/:customerId/classes')
@Roles(Role.INSTRUCTOR, Role.LMS_ADMIN)
export class CustomerClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  create(@Body() createClassDto: CreateClassDto, @AuthUser() user: UserDto) {
    checkAccess(user, { customerId: user.customer.id });
    return this.classesService.createClass(createClassDto, user);
  }

  @Patch(':classId')
  async update(@Param('classId') classId: string, @Body() updateClassDto: UpdateClassDto, @AuthUser() user: UserDto) {
    const existingClass = await this.classesService.findOne(classId, {});

    // If the user is an LMS_ADMIN, they can delete without restrictions
    if (!user.roles.includes(Role.LMS_ADMIN)) {
      checkAccess(user, { userId: existingClass.createdBy });
    }
    return this.classesService.update(classId, { ...updateClassDto });
  }

  @Get()
  findAll(
    @Param('customerId') customerId: string,
    @AuthUser() user: UserDto,
    @Paginate() query: QueryOptions<Class>,
  ): Promise<Page<Class>> {
    checkAccess(user, { customerId });
    query.filter = {
      ...query.filter,
      customer_id: user.customer.id,
    };
    return this.classesService.findAll(query);
  }

  @Get(':classId')
  async findOne(
    @Param('classId') classId: string,
    @Param('customerId') customerId: string,
    @AuthUser() user: UserDto,
  ): Promise<Class> {
    checkAccess(user, { customerId });
    return this.classesService.findOne(classId, { where: { customer: { id: customerId } } });
  }

  @Delete(':classId')
  async remove(@Param('classId') classId: string, @AuthUser() user: UserDto) {
    const existingClass = await this.classesService.findOne(classId, {});

    // If the user is an LMS_ADMIN, they can delete without restrictions
    if (user.roles.includes(Role.LMS_ADMIN)) {
      return this.classesService.delete(classId);
    }

    // If the user is an Instructor, check if they are the creator of the class
    if (user.roles.includes(Role.INSTRUCTOR)) {
      checkAccess(user, { userId: existingClass.createdBy });
      return this.classesService.delete(classId);
    }
  }
}
