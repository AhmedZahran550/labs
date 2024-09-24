import { Module } from '@nestjs/common';
import { LeaderboardsService } from './leaderboards.service';
import { LeaderboardsController } from './leaderboards.controller';
import { CustomersModule } from 'src/customers/customers.module';

@Module({
  controllers: [LeaderboardsController],
  providers: [LeaderboardsService],
  imports: [CustomersModule]
})
export class LeaderboardsModule {}
