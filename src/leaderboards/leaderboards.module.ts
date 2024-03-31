import { Module } from '@nestjs/common';
import { LeaderboardsService } from './leaderboards.service';
import { LeaderboardsController } from './leaderboards.controller';
import { ScoresModule } from 'src/scores/scores.module';
import { CustomersModule } from 'src/customers/customers.module';

@Module({
  controllers: [LeaderboardsController],
  providers: [LeaderboardsService],
  imports: [ScoresModule, CustomersModule]
})
export class LeaderboardsModule {}
