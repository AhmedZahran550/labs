import { Module, forwardRef } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { ClassesController } from './classes.controller';
import { CustomersModule } from 'src/customers/customers.module';
import { UsersModule } from 'src/users/users.module';
import { CoursesModule } from 'src/courses/courses.module';
import { ClassUsersController } from './classUsers.controller';
import { ClassesAssignmentsController } from './classesAssignments.controller';
import { ClassesAssignmentsService } from './classesAssignments.service';
import { StudentClassesController } from './student-class.controller';
import { ClassScoresController } from './classesScores.controller';
import { ExercisesModule } from 'src/exercises/exercises.module';

@Module({
  imports: [
    forwardRef(() => CustomersModule),
    UsersModule,
    forwardRef(() => CoursesModule),
    ExercisesModule
  ],
  controllers: [ClassesController, ClassUsersController, ClassesAssignmentsController, StudentClassesController, ClassScoresController],
  providers: [ClassesService, ClassesAssignmentsService],
  exports: [ClassesService],
})
export class ClassesModule {}
