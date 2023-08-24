import { Module, forwardRef } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { ExercisesModule } from 'src/exercises/exercises.module';
import { ExercisesController } from './courseExercises.controller';
import { CourseLabsService } from './courseLabs.service';

@Module({
  controllers: [CoursesController, ExercisesController],
  providers: [CoursesService,CourseLabsService],
  exports: [CoursesService,CourseLabsService],
  imports: [forwardRef(() => ExercisesModule)],
})
export class CoursesModule {}
