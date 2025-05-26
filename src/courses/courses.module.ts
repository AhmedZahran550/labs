import { Module, forwardRef } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { CourseUsersController } from './courseUsers.controller';
import { CourseUsersService } from './courseUsers.service';
import { ExercisesModule } from 'src/exercises/exercises.module';
import { ExercisesController } from './courseExercises.controller';
import { CoursesLabsService } from './courseLabs.service';
import { CourseLabPostQuizController } from './course-lab-post-quiz/course-lab-post-quiz.controller';
import { CourseLabPostQuizService } from './course-lab-post-quiz/course-lab-post-quiz.service';
import { ExperimentsModule } from '../experiments/experiments.module';
import { CourseLabsController } from './courseLabs.controller';
import { UsersModule } from 'src/users/users.module';
import { UserCoursesController } from './user-courses.controller';
import { CourseEnrollmentController } from './courseEnrollment.controller';
import { CourseEnrollmentService } from './courseEnrollment.service';
import { StudentCoursesController } from './student-course.controller';
import { StudentCoursesService } from './student-course.service';
import { CourseClassEnrollmentController } from './courseClassEnrollment.controller';
import { CourseClassEnrollmentService } from './courseClassEnrollment.service';
import { QuestionsModule } from 'src/questions/questions.module';
import { CourseSkill } from 'src/database/entities/courseSkill.entity';
import { Skill } from 'src/database/entities/skills.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { StudentCourse } from 'src/database/entities/studentCourse.entity';
import { ActionSkill } from 'src/database/entities/actionSkills.entity';
import { StudentSkillsController } from './student-skills.controller';

@Module({
  controllers: [
    CoursesController,
    ExercisesController,
    CourseLabPostQuizController,
    CourseUsersController,
    CourseLabsController,
    UserCoursesController,
    CourseEnrollmentController,
    StudentCoursesController,
    CourseClassEnrollmentController,
    StudentSkillsController,
  ],
  providers: [
    CoursesService,
    CoursesLabsService,
    CourseLabPostQuizService,
    CourseUsersService,
    CourseEnrollmentService,
    StudentCoursesService,
    CourseClassEnrollmentService,
  ],
  exports: [
    CoursesService,
    CoursesLabsService,
    CourseLabPostQuizService,
    CourseUsersService,
    CourseEnrollmentService,
    StudentCoursesService,
    CourseClassEnrollmentService,
    TypeOrmModule,
  ],
  imports: [
    forwardRef(() => ExperimentsModule),
    UsersModule,
    QuestionsModule,
    forwardRef(() => ExercisesModule),
    TypeOrmModule.forFeature([Skill, CourseSkill, User, StudentCourse, ActionSkill]),
  ],
})
export class CoursesModule {}
