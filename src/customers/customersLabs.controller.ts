import { Controller, Get, Param, Post, Body, Put, Delete } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { AddLabsDto } from './dto/add-customer-labs.dto';
import { QueryOptions } from 'src/database/query-options';

@Controller('customers/:customerId/labs')
@Roles(Role.ADMIN)
export class CustomerLabsController {
  constructor(private CustomersService: CustomersService) {}

  @Roles(Role.ADMIN, Role.LMS_ADMIN, Role.INSTRUCTOR, Role.RESELLER)
  @Get()
  getCustomerLabs(@Param('customerId') customerId: string, @Paginate() query: QueryOptions) {
    return this.CustomersService.getCustomerLabs(customerId, query);
  }

  @Post()
  addLabsToCustomer(@Param('customerId') customerId: string, @Body() addLabsDto: AddLabsDto) {
    return this.CustomersService.addLabsToCustomer(customerId, addLabsDto);
  }

  //   // findOne(@Param('id') id: string):  ClassName_singularDto {
  //   @Get(':id')
  //   getClassName_singular(@Param('id') id: string,@Param('customerId') customerId: string) {
  //     return this.CustomersService.(id);
  //   }

  //   @Post()
  //   createClassName_singular(@Body() className_singular: ClassName_singularDto) {
  //     this.classNameService.createClassName_singular(className_singular);
  //   }

  //   @Put()
  //   updateClassName_singular(@Body() className_singular: ClassName_singularDto) {
  //     this.classNameService.updateClassName_singular(className_singular);
  //   }

  /**
   * Delete className_singular
   * @param id
   */
  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  @Delete(':id')
  delete(@Param('id') id: string, @Param('customerId') customerId: string) {
    return this.CustomersService.deleteCustomerLabs(id, customerId);
  }
}
