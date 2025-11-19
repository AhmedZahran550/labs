import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { AuthUser, UserDto } from '../common/models/user.model';
import { Role } from '../auth/auth.model';
import { Roles } from '../auth/roles.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';

@Controller('teacher/dashboard')
@Roles(Role.INSTRUCTOR, Role.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeacherDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  getTeacherDashboard(@AuthUser() user: UserDto) {
    return this.dashboardService.getTeacherDashboard(user);
  }
}
