import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { LicensesService } from './licenses.service';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { CustomersController } from 'src/customers/customers.controller';
import { User } from 'src/auth/entities/user.entity';
import { Customer } from 'src/customers/entities/customer.entity';
import { PageDto } from '@common/paging/page.dto';

@Controller('users/:userId/licenses')
@Roles(Role.RESELLER)
export class UsersLicensesController {
  constructor(
    private readonly licensesService: LicensesService,
  ) {}
  

  @Post()
  create(@Body() createLicenseDto: CreateLicenseDto) {
    return this.licensesService.create(createLicenseDto);
  }

  @Get()
  findAll(@AuthUser() user: User, @Query() paging?: PageDto) {
    return this.licensesService.findAllLicense(user, paging);
  }

  @Get(':licenseId')
  async findOne(@Param('userId') userId: string, @Param('licenseId') licenseId: string, @AuthUser() user: User): Promise<Customer> {
    return this.licensesService.findOneLicense(userId, licenseId, user);  //find one is done here and in service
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
