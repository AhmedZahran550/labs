import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  ForbiddenException,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { PageDto } from '../common/paging/page.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { User } from 'src/auth/entities/user.entity';

@Controller('users')
@Roles(Role.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() userDto: CreateUserDto) {
    return this.usersService.set(userDto);
  }

  @Put(':id')
  set(@Param('id') id: string, @Body() userDto: CreateUserDto) {
    userDto.id = id;
    return this.usersService.set(userDto);
  }

  @Post(':id/impersonate')
  impersonate(@Param('id') id: string) {
    return this.usersService.impersonate(id);
  }

  @Patch(':id')
  patch(@Param('id') userId: string, @Body() userDto: UpdateUserDto) {
    userDto.id = userId;
    return this.usersService.update(userId, userDto);
  }

  @Patch(':id/profile')
  @Roles(Role.USER)
  update(
    @Param('id') userId: string,
    @Body() userDto: UpdateUserDto,
    @AuthUser() user: User,
  ) {
    userDto.id = userId;
    this.checkAccess(user, userId);
    return this.usersService.update(userId, userDto);
  }

  @Delete(':id/profile')
  @Roles(Role.LEARNER, Role.ADMIN)
  @HttpCode(HttpStatus.ACCEPTED)
  deleteAccount(@Param('id') userId: string, @AuthUser() user: User) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(user, userId);
    return this.usersService.deleteAccount(userId);
  }

  @Get()
  @Roles(Role.MANAGER, Role.ADMIN)
  findAll(@Query() paging: PageDto) {
    return this.usersService.findAll(paging);
  }

  @Get(':id')
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  // @Patch(':id')
  // @HttpCode(HttpStatus.NO_CONTENT)
  // @IsNotEmptyPayload()
  // @Roles(Role.ADMIN)
  // update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
  //   return this.usersService.update(id, updateUserDto);
  // }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  checkAccess(user: User, userId?: string) {
    if (user.id !== userId) {
      throw new ForbiddenException('Access denied');
    }
  }
}
