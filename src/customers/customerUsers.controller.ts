import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { User } from 'src/users/entities/user.entity';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { CustomerUsersService } from './customerUsers.service';

@Controller('customers/:customerId/users')
@Roles(Role.LMS_ADMIN)
export class CustomerUsersController {
  constructor(private readonly customerUsersService: CustomerUsersService) {}

  @Get()
  @Roles(Role.LMS_ADMIN, Role.INSTRUCTOR)
  findAll(@Param('customerId') customerId: string) {
    return this.customerUsersService.findAll(customerId);
  }
  @Get(':userId')
  @Roles(Role.LMS_ADMIN, Role.INSTRUCTOR, Role.LEARNER)
  findOne(
    @Param('customerId') customerId: string,
    @Param('userId') userId: string,
    @AuthUser() user: User,
  ) {
    this.checkAccess(customerId, user);
    return this.customerUsersService.findById(customerId, userId);
  }

  @Post()
  @Roles(Role.LMS_ADMIN)
  create(
    @Param('customerId') customerId: string,
    @Body() userDto: CreateUserDto,
    @AuthUser() user: User,
  ) {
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
    this.checkAccess(customerId, user, userDto);
    return this.customerUsersService.set(userDto);
  }

  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('customerId') customerId: string,
    @Param('userId') userId: string,
    @AuthUser() user: User,
  ) {
    this.checkAccess(customerId, user);
    const existingUser = await this.customerUsersService.findById(
      customerId,
      userId,
    );
    if (existingUser) {
      return this.customerUsersService.remove(userId);
    }
  }

  checkAccess(customerId: string, user: User, createUserDto?: CreateUserDto) {
    if (
      customerId !== user.customer.id ||
      (createUserDto && customerId !== createUserDto.customer.id)
    ) {
      throw new ForbiddenException('Access denied');
    }
  }
}
