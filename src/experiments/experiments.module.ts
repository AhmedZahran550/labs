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
import { ActionSkill } from 'src/database/entities/actionSkills.entity';
import { MissionAction } from 'src/database/entities/missionActions.entity';
import { Mission } from 'src/database/entities/missions.entity';
import { Lab } from 'src/database/entities/lab.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourseSkill } from 'src/database/entities/courseSkill.entity';
import { ComponentsService } from 'src/components/components.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lab, Mission, MissionAction, ActionSkill, CourseSkill]),
    CustomersModule,
    forwardRef(() => CoursesModule),
    QuestionsModule,
    ExercisesModule,
  ],
  controllers: [StepsController, ExperimentsController, PostquizController],
  providers: [StepsService, ExperimentService, ComponentsService],
  exports: [ExperimentService],
})
export class ExperimentsModule {}
