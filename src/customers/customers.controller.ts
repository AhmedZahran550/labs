import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  ForbiddenException,
  UseInterceptors,
  Query,
} from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { IsNotEmptyPayload } from '@decorators/notEmpty.decorator';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PaginateQuery, Paginate } from 'nestjs-paginate';
import { CreateCustomerDto, CustomerType } from './dto/create-customer.dto';
import { PolicyAction, Subject } from '../auth/policies.types';
import { Policies } from '../auth/decorator/policies.decorator';
import { UserDto } from 'src/common/models/user.model';
import { Customer } from 'src/database/entities/customer.entity';
import { CustomersService } from './customers.service';
import { checkAccess } from '@common/auth-utils';
import { Not } from 'typeorm';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { Cacheable, CacheEvict } from '@decorators/cache.decorator';
import { QueryOptions } from 'src/database/query-options';

@Roles(Role.ADMIN)
@Controller('customers')
export class CustomersController {
  constructor(private readonly CustomersService: CustomersService) {}

  @Post()
  @CacheEvict('customers:all')
  create(@Body() createCustomerDto: CreateCustomerDto, @AuthUser() user: UserDto) {
    return this.CustomersService.create({ ...createCustomerDto, createdBy: user.id } as any);
  }

  @Put()
  @CacheEvict('customers:all')
  set(@Body() createCustomerDto: CreateCustomerDto, @AuthUser() user: UserDto) {
    return this.CustomersService.set({ ...createCustomerDto, createdBy: user.id } as any);
  }

  @Get()
  @Policies({ action: PolicyAction.Get, subject: Subject.customers })
  @Cacheable({ key: 'customers:all', ttl: 3600 })
  findAll(@Paginate() query: QueryOptions<Customer>) {
    return this.CustomersService.findAll(query);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN)
  // @Policies({ action: PolicyAction.Get, subject: Subject.customer })
  findOne(@AuthUser() user: UserDto, @Param('id') id: string) {
    !user.roles.includes(Role.ADMIN) && checkAccess(user, { customerId: id });
    return this.CustomersService.findOne(id); //Remove cache
  }

  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  @Patch(':id')
  @CacheEvict('customers:all')
  @IsNotEmptyPayload()
  update(@AuthUser() user: UserDto, @Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto) {
    if (user.roles.includes(Role.LMS_ADMIN)) {
      checkAccess(user, { customerId: id });
      return this.CustomersService.updateCustomerOptions(id, updateCustomerDto);
    }
    try {
      return this.CustomersService.update(id, updateCustomerDto);
    } catch (error) {
      throw error;
    }
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @CacheEvict('customers:all')
  remove(@Param('id') id: string, @Query('forceDelete') forceDelete: string) {
    if (!!forceDelete) {
      return this.CustomersService.delete(id);
    } else {
      return this.CustomersService.softDelete(id);
    }
  }
}
