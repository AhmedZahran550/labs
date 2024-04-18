import { Module, forwardRef } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { CourseGroupsController } from './courseGroups.controller';
import { CourseGroupsService } from './courseGroups.service';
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
    CourseGroupsController
  ],
  providers: [CoursesService, CourseLabsService, CourseLabPostQuizService, CourseGroupsService],
  exports: [CoursesService, CourseLabsService, CourseLabPostQuizService, CourseGroupsService],
  imports: [forwardRef(() => ExercisesModule),forwardRef(() => ExperimentsModule)],
})
export class CoursesModule {}
