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
  Post,
  Put,
  Query
} from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { User } from 'src/auth/entities/user.entity';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { CustomerUsersService } from './customerUsers.service';
import { PageDto } from '../common/paging/page.dto';


@Controller('customers/:customerId/users')
@Roles(Role.ADMIN, Role.LMS_ADMIN)
export class CustomerUsersController {
  constructor(private readonly customerUsersService: CustomerUsersService) {}

  @Get()
  @Roles(Role.LMS_ADMIN, Role.INSTRUCTOR)
  findAll(@Param('customerId') customerId: string,@Query() paging?: PageDto) {
    return this.customerUsersService.findAll(customerId,paging);
  }
  @Get(':userId')
  @Roles(Role.LMS_ADMIN, Role.INSTRUCTOR, Role.LEARNER)
  findOne(
    @Param('customerId') customerId: string,
    @Param('userId') userId: string,
    @AuthUser() user: User,
  ) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(customerId, user);
    return this.customerUsersService.findById(customerId, userId);
  }

  @Post()
  create(
    @Param('customerId') customerId: string,
    @Body() userDto: CreateUserDto,
    @AuthUser() user: User,
  ) {
    !user.roles.includes(Role.ADMIN) &&
      this.checkAccess(customerId, user, userDto);
    return this.customerUsersService.set(userDto);
  }

  @Put(':userId')
  put(
    @Param('customerId') customerId: string,
    @Param('userId') userId: string,
    @Body() userDto: CreateUserDto,
    @AuthUser() user: User,
  ) {
    userDto.id = userId;
    !user.roles.includes(Role.ADMIN) &&
      this.checkAccess(customerId, user, userDto);
    return this.customerUsersService.set(userDto);
  }

  @Patch(':userId')
  patch(
    @Param('customerId') customerId: string,
    @Param('userId') userId: string,
    @Body() userDto: UpdateUserDto,
    @AuthUser() user: User,
  ) {
    userDto.id = userId;
    !user.roles.includes(Role.ADMIN) &&
      this.checkAccess(customerId, user, userDto);
    return this.customerUsersService.update(userId, userDto);
  }

  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('customerId') customerId: string,
    @Param('userId') userId: string,
    @AuthUser() user: User,
  ) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(customerId, user);
    const existingUser = await this.customerUsersService.findById(
      customerId,
      userId,
    );
    if (existingUser) {
      return this.customerUsersService.remove(userId);
    }
  }

  checkAccess(customerId: string, user: User, userDto?: UpdateUserDto) {
    if (
      customerId !== user.customer.id ||
      (userDto && customerId !== userDto.customer.id)
    ) {
      throw new ForbiddenException('Access denied');
    }
  }
}
