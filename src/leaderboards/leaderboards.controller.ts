import { Controller, Get, Query } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { leaderboardQueryDto } from './dto/query-leaderboard.dto';
import { LeaderboardsService } from './leaderboards.service';
import { User } from 'src/auth/entities/user.entity';

@Controller('leaderboard')
@Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LEARNER)
export class LeaderboardsController {
  constructor(private readonly leaderboardsService: LeaderboardsService) {}

  @Get()
  findAll(@Query() dto: leaderboardQueryDto, @AuthUser() user: User) {
    dto.user = user
    return this.leaderboardsService.findAll(dto);
  }
}
