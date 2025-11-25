import { Module } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { TicketsController } from './tickets.controller';
import { CoursesModule } from '../courses/courses.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [CoursesModule, NotificationsModule, UsersModule],
  exports: [TicketsService],
  controllers: [TicketsController],
  providers: [TicketsService],
})
export class TicketsModule {}
