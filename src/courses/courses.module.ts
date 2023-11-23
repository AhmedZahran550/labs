import { Module, forwardRef } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { ExercisesModule } from 'src/exercises/exercises.module';
import { ExercisesController } from './courseExercises.controller';
import { CourseLabsService } from './courseLabs.service';
import { CourseLabPostQuizController } from './course-lab-post-quiz/course-lab-post-quiz.controller';
import { CourseLabPostQuizService } from './course-lab-post-quiz/course-lab-post-quiz.service';
import { ExperimentsModule } from '../experiments/experiments.module';

@Module({
  controllers: [
    CoursesController,
    ExercisesController,
    CourseLabPostQuizController,
  ],
  providers: [CoursesService, CourseLabsService, CourseLabPostQuizService],
  exports: [CoursesService, CourseLabsService, CourseLabPostQuizService],
  imports: [forwardRef(() => ExercisesModule),forwardRef(() => ExperimentsModule)],
})
export class CoursesModule {}
