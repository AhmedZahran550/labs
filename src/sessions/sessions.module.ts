import { Module } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { SessionsController } from './sessions.controller';
import { UsersSessionsController } from './userSessions.controller';

@Module({
  controllers: [SessionsController, UsersSessionsController],
  providers: [SessionsService],
  exports: [SessionsService],
})
export class SessionsModule {}
