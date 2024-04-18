import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post
} from '@nestjs/common';
import { User } from 'src/auth/entities/user.entity';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { CustomerGroupsService } from './customer-groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';

@Controller('customers/:customerId/groups')
@Roles(Role.ADMIN, Role.LMS_ADMIN)
export class CustomerGroupsController {
  constructor(private readonly customerGroupsService: CustomerGroupsService) {}

  @Get()
  @Roles(Role.ADMIN, Role.LMS_ADMIN, Role.INSTRUCTOR)
  findAll(@Param('customerId') customerId: string) {
    return this.customerGroupsService.findAll(customerId);
  }

  @Get(':groupId')
  @Roles(Role.LMS_ADMIN, Role.INSTRUCTOR, Role.LEARNER)
  findOne(@Param('customerId') customerId: string, @Param('groupId') userId: string, @AuthUser() user: User) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(customerId, user);
    return this.customerGroupsService.findOne(customerId, userId);
  }

  @Post()
  create(@Param('customerId') customerId: string, @Body() dto: CreateGroupDto, @AuthUser() user: User) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(customerId, user);
    return this.customerGroupsService.create(customerId, dto);
  }

  @Patch(':groupId')
  patch(
    @Param('customerId') customerId: string,
    @Param('groupId') groupId: string,
    @Body() dto: UpdateGroupDto,
    @AuthUser() user: User,
  ) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(customerId, user);
    return this.customerGroupsService.update(customerId, groupId, dto);
  }

  @Delete(':groupId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('customerId') customerId: string, @Param('groupId') groupId: string, @AuthUser() user: User) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(customerId, user);
    return this.customerGroupsService.remove(customerId, groupId);
  }

  checkAccess(customerId: string, user: User) {
    if (customerId !== user.customer.id) {
      throw new ForbiddenException('Access denied');
    }
  }
}
