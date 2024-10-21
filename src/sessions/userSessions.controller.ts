import { Controller, Patch, Param, Body, ForbiddenException } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { UpdateSessionDto } from './dto/update-session.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { UserDto } from '@common/models/user.model';

@Controller('users/sessions')
export class UsersSessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER, Role.LMS_ADMIN, Role.RESELLER, Role.MANAGER)
  @Patch(':sessionId')
  async updateLastActiveDate(
    @Param('sessionId') sessionId: string,
    @Body() updateSessionDto: UpdateSessionDto,
    @AuthUser() user: UserDto,
  ) {
    if (user.sessionId !== sessionId) {
      throw new ForbiddenException('You are not authorized to update this session.');
    }
    const { lastActiveDate } = updateSessionDto;
    return this.sessionsService.update(sessionId, { lastActiveDate });
  }
}
