import { Controller, Get, Param } from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { UsersService } from './users.service';
import { UserDto } from '../common/models/user.model';

@Controller('profile')
@Roles(Role.ADMIN, Role.LMS_ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.RESELLER)
export class ProfileController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findOne(@AuthUser() user: UserDto) {
    return this.usersService.findOne(user.id);
  }
}
