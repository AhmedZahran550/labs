import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { IsNotEmptyPayload } from '@decorators/notEmpty.decorator';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { User } from '../auth/entities/user.entity';
import { PolicyAction, Subject } from '../auth/policies.types';
import { Policies } from '../auth/decorator/policies.decorator';
// import { Policies } from 'src/auth/decorator/policies.decorator';
// import { PolicyAction, Subject } from 'src/auth/policies.types';

@Controller('customers')

export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }

  @Get()
  @Policies({ action: PolicyAction.Get, subject: Subject.customers })
  async findAll() {

    const customers = await this.customersService.findAll();
    return customers?.filter((customer) => customer.type !== 'demo');
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  // @Policies({ action: PolicyAction.Get, subject: Subject.customer })
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Roles(Role.ADMIN, Role.LMS_ADMIN)
  @Patch(':id')
  @IsNotEmptyPayload()
  update(
    @AuthUser() user: User,
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    if (user.roles.includes(Role.LMS_ADMIN)) {
      this.checkAccess(user, id);
      return this.customersService.updateCustomerOptions(
        id,
        updateCustomerDto,
      );
    }
    try {
      const serializedDTO = JSON.parse(JSON.stringify(updateCustomerDto));
      return this.customersService.update(id, serializedDTO);
    } catch (error) {
      throw error
    }
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.customersService.remove(id);
  }

  checkAccess(user: User, customerId?: string) {
    if (user.customer.id !== customerId) {
      throw new ForbiddenException('Access denied');
    }
  }

  // customer users
}
