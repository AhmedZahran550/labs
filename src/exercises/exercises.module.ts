import { Module } from '@nestjs/common';
import { ExercisesService } from './exercises.service';
import { ExercisesController } from './exercises.controller';
import { ScoresModule } from 'src/scores/scores.module';
import { ExperimentsModule } from 'src/experiments/experiments.module';

@Module({
  controllers: [ExercisesController],
  providers: [ExercisesService],
  exports: [ExercisesService],
  imports: [ScoresModule, ExperimentsModule],
})
export class ExercisesModule {}
