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

    const createdLicense = await this.licensesService.createCustomerWithDefaults(userId, body);

    return createdLicense;
  }

  @Post(':licenseId/renewal')
  update(@Param('userId') userId: string, @Param('licenseId') licenseId: string) {
    //Extends the expireAt time by one month
    return this.licensesService.updateExpireDate(userId, licenseId); 
  }

  @Get()
  findAll(@Param('userId') userId: string, @Query() paging?: PageDto) {
    return this.licensesService.findAllLicense(userId, paging);
  }

  @Get(':licenseId')
  async findOne(@Param('userId') userId: string, @Param('licenseId') licenseId: string): Promise<Customer> {
    return this.licensesService.findOneLicense(userId, licenseId);  //find one is done here and in service
  }

  @Delete(':licenseId')
  remove(@Param('userId') userId: string, @Param('licenseId') licenseId: string) {
    return this.licensesService.removeLicense(userId, licenseId);
  }
}
