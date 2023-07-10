import { Module, forwardRef } from '@nestjs/common';
import { ExercisesService } from './exercises.service';
import { ExercisesController } from './exercises.controller';
import { ScoresModule } from 'src/scores/scores.module';
import { ExperimentsModule } from 'src/experiments/experiments.module';
import { CoursesModule } from 'src/courses/courses.module';

@Module({
  controllers: [ExercisesController],
  providers: [ExercisesService],
  exports: [ExercisesService],
  imports: [ScoresModule, forwardRef(() => ExperimentsModule),forwardRef(()=>CoursesModule)],
})
export class ExercisesModule {}
