import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { AuthUser, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { UserDto } from '../common/models/user.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { QueryOptions } from 'src/database/query-options';

@Roles(Role.ADMIN)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN, Role.LEARNER)
  create(@Body() createNotificationDto: CreateNotificationDto, @AuthUser() user: UserDto) {
    const notification = {
      ...createNotificationDto,
      createdBy: user.id,
      user: {
        id: createNotificationDto.user.id,
      },
    };
    return this.notificationsService.create(notification);
  }

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN, Role.LEARNER)
  @Get()
  findAll(@AuthUser() user: UserDto, @Paginate() query: QueryOptions) {
    return this.notificationsService.findAll({ ...query, where: { user: { id: user.id } } });
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN, Role.LEARNER)
  findOne(@Param('id') id: string) {
    return this.notificationsService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LMS_ADMIN, Role.LEARNER)
  update(@Param('id') id: string, @Body() updateNotificationDto: UpdateNotificationDto) {
    delete updateNotificationDto.user;
    return this.notificationsService.update(id, updateNotificationDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.notificationsService.delete(id);
  }
}
