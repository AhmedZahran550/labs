import { Body, Controller, Post } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { AnyValidBody } from 'src/common/anyValidBody.decorator';
import { User } from 'src/users/entities/user.entity';
import { AnalyticsService } from './analytics.service';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';

@Controller('analytics')
@Roles(Role.USER)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post()
  create(
    @AnyValidBody() createAnalyticsDto: CreateAnalyticsDto,
    @AuthUser() user: User,
  ) {
    createAnalyticsDto.userId = (user as any).uid;
    return this.analyticsService.create(createAnalyticsDto);
  }
}
