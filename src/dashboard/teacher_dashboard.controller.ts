import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { Role } from '../auth/auth.model';
import { UserDto } from '@common/models/user.model';
import { AuthUser, Roles } from 'src/auth/decorator';

@Controller('dashboard')
export class TeacherDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  @Get('teacher')
  getTeacherDashboardData(@AuthUser() user: UserDto) {
    return this.dashboardService.getTeacherDashboard(user.id);
  }

  @Roles(Role.LEARNER)
  @Get('student')
  getStudentDashboardData(@AuthUser() user: UserDto) {
    return this.dashboardService.getStudentDashboard(user.id);
  }
}
