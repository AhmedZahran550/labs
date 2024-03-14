import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UnauthorizedException } from '@nestjs/common';
import { LicensesService } from './licenses.service';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { CustomersController } from 'src/customers/customers.controller';
import { User } from 'src/auth/entities/user.entity';
import { Customer } from 'src/customers/entities/customer.entity';
import { PageDto } from '@common/paging/page.dto';
import { UsersService } from 'src/users/users.service';
import { CreateCustomerDto } from 'src/customers/dto/create-customer.dto';
import { CustomersService } from 'src/customers/customers.service';
import { CoursesService } from 'src/courses/courses.service';
import { CreateCourseDto } from 'src/courses/dto/create-course.dto';

@Controller('users/:userId/licenses')
@Roles(Role.RESELLER, Role.ADMIN)
export class UsersLicensesController {
  constructor(private readonly licensesService: LicensesService, private readonly customersService: CustomersService,
    private readonly coursesService: CoursesService, private readonly usersService: UsersService) {}
  

  @Post()
  async create(  //This one creates the customer with default settings
    @Param('userId') userId: string,
    @Body() body: CreateLicenseDto,
    @AuthUser() user: User
  ) {
    if (user.id !== userId) {
      throw new UnauthorizedException('Access denied');
    }

    const createdLicense = await this.licensesService.createCustomerWithDefaults(body);

    return createdLicense;
  }

  @Post('createCourse')
  async createCourses(@Body() createCourseDto: CreateCourseDto) {  
    //This one creates one course with default values
    const courseNames = ['General'];
    const createdCourses = [];
    for (const name of courseNames) {
      const courseDto: CreateCourseDto = {
        ...createCourseDto,
        name,
      };
      const createdCourse = await this.coursesService.create(courseDto);
      createdCourses.push(createdCourse);
    }
    return createdCourses;
  }

  @Get()
  findAll(@Param('userId') userId: string, @Query() paging?: PageDto) {
    return this.licensesService.findAllLicense(userId, paging);
  }

  @Get(':licenseId')
  async findOne(@Param('userId') userId: string, @Param('licenseId') licenseId: string): Promise<Customer> {
    return this.licensesService.findOneLicense(userId, licenseId);  //find one is done here and in service
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLicenseDto: UpdateLicenseDto) {
    return this.licensesService.update(+id, updateLicenseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.licensesService.remove(+id);
  }
}
