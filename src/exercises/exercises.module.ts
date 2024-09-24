import { Module, forwardRef } from '@nestjs/common';
import { ExercisesService } from './exercises.service';
import { ExercisesController } from './exercises.controller';
import { CoursesModule } from 'src/courses/courses.module';
import { CoursesLabsService } from 'src/courses/courseLabs.service';

@Module({
  controllers: [ExercisesController],
  providers: [ExercisesService],
  exports: [ExercisesService],
  imports: [forwardRef(()=>CoursesModule)],
})
export class ExercisesModule {}
