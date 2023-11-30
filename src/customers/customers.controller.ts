import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { Roles } from 'src/auth/decorator';
import { IsNotEmptyPayload } from '@decorators/notEmpty.decorator';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
// import { Policies } from 'src/auth/decorator/policies.decorator';
// import { PolicyAction, Subject } from 'src/auth/policies.types';

@Controller('customers')
@Roles(Role.ADMIN)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }

  @Get()
  findAll() {
    return this.customersService.findAll();
  }

  @Get(':id')
  // @Policies({ action: PolicyAction.Get, subject: Subject.customer })
  findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Patch(':id')
  @IsNotEmptyPayload()
  update(
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    try {
      const serializedDTO = JSON.parse(JSON.stringify(updateCustomerDto));
      return this.customersService.update(id, serializedDTO);
    } catch (error) {
      console.error(error);
    }
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.customersService.remove(id);
  }

  // customer users
}
