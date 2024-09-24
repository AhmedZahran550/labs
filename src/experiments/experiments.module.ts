import { Module, forwardRef } from '@nestjs/common';
import { CustomersModule } from 'src/customers/customers.module';
import { ExperimentsController } from './experiments.controller';
import { StepsController } from './steps.controller';
import { StepsService } from './steps.service';
import { CoursesModule } from 'src/courses/courses.module';
import { PostquizController } from './postquiz.controller';
import { ExperimentService } from './experiments.service';
import { QuestionsModule } from 'src/questions/questions.module';
import { ExercisesModule } from 'src/exercises/exercises.module';

@Module({
  imports: [CustomersModule, forwardRef(() => CoursesModule),QuestionsModule,ExercisesModule],
  controllers: [StepsController, ExperimentsController,PostquizController],
  providers: [StepsService,ExperimentService],
  exports: [ExperimentService],
})
export class ExperimentsModule {}
