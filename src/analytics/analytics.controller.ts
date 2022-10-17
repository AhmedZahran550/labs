import { Body, Controller, Headers, Post } from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { User } from '../users/entities/user.entity';
import { AnalyticsService } from './analytics.service';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';

@Controller('analytics')
@Roles(Role.USER)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post()
  create(
    @Body() createAnalyticsDto: CreateAnalyticsDto,
    @AuthUser() user: User,
    @Headers('sessionId') sessionId: string,
  ) {
    createAnalyticsDto.userId = (user as any).uid;
    createAnalyticsDto.sessionId = sessionId;
    return this.analyticsService.create(createAnalyticsDto);
  }
}
