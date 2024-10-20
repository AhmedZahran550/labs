import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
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
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { UsersService } from './users.service';
import { PaginateQuery, Paginate } from 'nestjs-paginate';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserDto } from 'src/auth/dto/create-user.dto';
import { UserDto } from '../common/models/user.model';
import { SessionsService } from 'src/sessions/sessions.service';
import { UpdateSessionDto } from 'src/sessions/dto/update-session.dto';

@Controller('users')
@Roles(Role.ADMIN)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly sessionsService: SessionsService,
  ) {}

  @Post()
  create(@Body() userDto: CreateUserDto, @AuthUser() user: UserDto) {
    return this.usersService.createUser({ ...userDto, createdBy: user.id } as any);
  }

  @Get()
  findAll(@Paginate() query: PaginateQuery) {
    return this.usersService.findAll({ ...query }); //Remove cache
  }

  @Roles(Role.ADMIN, Role.LEARNER, Role.INSTRUCTOR, Role.LMS_ADMIN)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id, {
      relations: ['customer'],
      relationLoadStrategy: 'query',
      select: ['customer.id' as any],
      enableCache: true,
      ttl: 3600,
    });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateKitDto: UpdateUserDto) {
    return this.usersService.update(id, { ...updateKitDto } as any);
  }

  @Delete(':id/profile')
  @Roles(Role.LEARNER, Role.ADMIN)
  @HttpCode(HttpStatus.ACCEPTED)
  deleteAccount(@Param('id') userId: string, @AuthUser() user: UserDto) {
    !user.roles.includes(Role.ADMIN) && this.checkAccess(user, userId);
    return this.usersService.softDelete(userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @Query('forceDelete') forceDelete: string) {
    if (!!forceDelete) {
      return this.usersService.delete(id);
    } else {
      return this.usersService.softDelete(id);
    }
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN, Role.RESELLER, Role.MANAGER)
  @Patch('lastActive')
  lastActiveDate(@Body() updateSessionDto: UpdateSessionDto, @AuthUser() user: UserDto) {
    const { lastActiveDate } = updateSessionDto;
    return this.sessionsService.update(user.sessionId, { lastActiveDate });
  }

  checkAccess(user: UserDto, userId?: string) {
    if (user.id !== userId) {
      throw new ForbiddenException('Access denied');
    }
  }
}
