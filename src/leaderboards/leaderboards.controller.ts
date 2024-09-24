import { Controller, Get, Query } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { leaderboardQueryDto } from './dto/query-leaderboard.dto';
import { LeaderboardsService } from './leaderboards.service';
import { UserDto } from 'src/common/models/user.model';

@Controller('leaderboard')
@Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LEARNER)
export class LeaderboardsController {
  constructor(private readonly leaderboardsService: LeaderboardsService) {}

  @Get()
  findAll(@Query() dto: leaderboardQueryDto, @AuthUser() user: UserDto) {
    dto.user = user
    return this.leaderboardsService.findAll(dto);
  }
}
