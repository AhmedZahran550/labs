import { Module, forwardRef } from '@nestjs/common';
import { ExercisesService } from './exercises.service';
import { ExercisesController } from './exercises.controller';
import { CoursesModule } from 'src/courses/courses.module';
import { CoursesLabsService } from 'src/courses/courseLabs.service';
import { MissionActionsController } from './exerciseMissions.controller';
import { MissionActionsService } from './exerciseMissions.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExerciseAction } from 'src/database/entities/exerciseActions.entity';
import { ActionSkill } from 'src/database/entities/actionSkills.entity';
import { MissionAction } from 'src/database/entities/missionActions.entity';
import { Mission } from 'src/database/entities/missions.entity';

@Module({
  controllers: [ExercisesController, MissionActionsController],
  providers: [ExercisesService, MissionActionsService],
  exports: [ExercisesService],
  imports: [
    forwardRef(() => CoursesModule),
    TypeOrmModule.forFeature([ExerciseAction, ActionSkill, Mission, MissionAction]),
  ],
})
export class ExercisesModule {}
