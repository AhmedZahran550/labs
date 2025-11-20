import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { Role } from '../auth/auth.model';
import { UserDto } from '@common/models/user.model';
import { AuthUser, Roles } from 'src/auth/decorator';

@Controller('teacher/dashboard')
@Roles(Role.INSTRUCTOR, Role.ADMIN)
export class TeacherDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('data')
  getDashboardData(@AuthUser() user: UserDto) {
    return this.dashboardService.getTeacherDashboardData(user.id);
  }

  @Get('stats')
  getTeacherDashboard(@AuthUser() user: UserDto) {
    return this.dashboardService.getDashBoardMetrics(user.id);
  }
}
