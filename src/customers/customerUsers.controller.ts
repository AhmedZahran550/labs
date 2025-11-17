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
  Query,
} from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { UpdateUserDto } from 'src/users/dto/update-user.dto';
import { UserDto } from 'src/common/models/user.model';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { CustomerUsersService } from './customerUsers.service';
import { QueryOptions } from 'src/database/query-options';

@Controller('customers/:customerId/users')
@Roles(Role.LMS_ADMIN, Role.INSTRUCTOR, Role.ADMIN)
export class CustomerUsersController {
  constructor(private readonly customerUsersService: CustomerUsersService) {}

  @Get()
  @Roles(Role.LMS_ADMIN, Role.INSTRUCTOR, Role.ADMIN)
  findAll(@Param('customerId') customerId: string, @Paginate() query: QueryOptions) {
    return this.customerUsersService.findAll(customerId, { ...query }); //Remove cache
  }

  @Get(':userId')
  findOne(@Param('customerId') customerId: string, @Param('userId') userId: string, @AuthUser() user: UserDto) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(customerId, user);
    return this.customerUsersService.findById(customerId, userId); //Remove cache
  }

  @Post()
  @Roles(Role.LMS_ADMIN, Role.ADMIN)
  create(@Param('customerId') customerId: string, @Body() userDto: CreateUserDto, @AuthUser() user: UserDto) {
    this.checkAccess(customerId, user, userDto);
    return this.customerUsersService.set({ ...userDto, createdBy: user.id } as any);
  }

  // @Put(':userId')
  // put(
  //   @Param('customerId') customerId: string,
  //   @Param('userId') userId: string,
  //   @Body() userDto: CreateUserDto,
  //   @AuthUser() user: User,
  // ) {
  //   userDto.id = userId;
  //   !user.roles.includes(Role.ADMIN) && this.checkAccess(customerId, user, userDto);
  //   return this.customerUsersService.set({ ...userDto, createdBy: user.id } as any);
  // }

  @Patch(':userId')
  @Roles(Role.LMS_ADMIN, Role.ADMIN)
  patch(
    @Param('customerId') customerId: string,
    @Param('userId') userId: string,
    @Body() userDto: UpdateUserDto,
    @AuthUser() user: UserDto,
  ) {
    userDto.id = userId;
    this.checkAccess(customerId, user, userDto);
    return this.customerUsersService.update(userId, userDto);
  }

  @Delete(':userId')
  @Roles(Role.LMS_ADMIN, Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('customerId') customerId: string, @Param('userId') userId: string, @AuthUser() user: UserDto) {
    this.checkAccess(customerId, user);
    return this.customerUsersService.remove(userId);
  }

  checkAccess(customerId: string, user: UserDto, userDto?: UpdateUserDto) {
    // Allow ADMIN users to bypass the customerId check
    if (user.roles.includes(Role.ADMIN)) {
      return;
    }
    if (customerId !== user.customer.id) {
      throw new ForbiddenException('Access denied');
    }
  }

  // checkAccess(customerId: string, user: UserDto, userDto?: UpdateUserDto) {
  //   if ((customerId !== user.customer.id) || (userDto && customerId !== userDto.customer.id)) {
  //     throw new ForbiddenException('Access denied');
  //   }
  // }
}
