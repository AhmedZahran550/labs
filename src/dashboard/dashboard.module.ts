import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { TeacherDashboardController } from './teacher_dashboard.controller';
import { CoursesModule } from 'src/courses/courses.module';
import { TicketsModule } from 'src/tickets/tickets.module';

@Module({
  controllers: [TeacherDashboardController],
  providers: [DashboardService],
  imports: [CoursesModule, TicketsModule],
})
export class DashboardModule {}
