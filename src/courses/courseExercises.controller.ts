import { AnyValidBody } from '@decorators/anyValidBody.decorator';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Controller, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { CreateExerciseDto } from 'src/exercises/dto/create-exercise.dto';
import { UpdateExerciseDto } from 'src/exercises/dto/update-exercise.dto';
import { ExercisesService } from 'src/exercises/exercises.service';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { UserDto } from '../common/models/user.model';
import { CoursesService } from './courses.service';
import { defaultScoreResponse } from 'src/exercises/entities/default-score-response';
import { v4 as uuid } from 'uuid';

@Controller('courses/:courseId/exercises')
@Roles(Role.ADMIN)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  // @Get(':exerciseId')
  // @UseNotFoundInterceptor()
  // findOne(
  //   @Param('courseId') courseId: string,
  //   @Param('exerciseId') exerciseId: string,
  // ) {
  //   return this.exercisesService.findOne(exerciseId);
  // }

  // @Post()
  // @Roles(Role.LEARNER,Role.INSTRUCTOR,Role.ADMIN)
  // create(
  //   @Param('courseId') courseId: string,
  //   @AnyValidBody() createExerciseDto: CreateExerciseDto,
  //   @AuthUser() user: User,
  //   @Headers('sessionId') sessionId: string,
  // ) {
  //   return this.exercisesService.create(
  //     this.addUserData(createExerciseDto, user),
  //   );
  // }

  @Post()
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  async create(
    @Param('courseId') courseId: string,
    @AnyValidBody() createExerciseDto: CreateExerciseDto,
    @AuthUser() user: UserDto,
  ) {
    const exerciseId = uuid();
    createExerciseDto.courseId = courseId;
    if (courseId === 'test') {
      return;
    }
    return await this.exercisesService.setEx(exerciseId, createExerciseDto, user);
  }

  @Post(':exerciseId')
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  async createWithId(
    @Param('courseId') courseId: string,
    @Param('exerciseId') exerciseId: string,
    @AnyValidBody() createExerciseDto: CreateExerciseDto,
    @AuthUser() user: UserDto,
  ) {
    createExerciseDto.courseId = courseId;
    if (courseId === 'test') {
      return;
    }
    return await this.exercisesService.setEx(exerciseId, createExerciseDto, user);
  }

  @Patch(':exerciseId')
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(
    @Param('courseId') courseId: string,
    @Param('exerciseId') exerciseId: string,
    @AnyValidBody() updateExerciseDto: UpdateExerciseDto,
  ) {
    // updateExerciseDto.courseId = courseId;
    if (courseId === 'test') {
      return; // Or return a custom response indicating that the operation was skipped
    }

    // ---- handle the typo ----
    if ('graphAnalaysis' in updateExerciseDto) {
      // @ts-ignore – we know this property only exists at runtime
      updateExerciseDto.graphAnalysis = (updateExerciseDto as any).graphAnalaysis;
      delete (updateExerciseDto as any).graphAnalaysis;
    }
    return await this.exercisesService.update(exerciseId, updateExerciseDto);
  }

  @Get('/:exerciseId/score')
  @UseNotFoundInterceptor()
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  getScore(@Param('exerciseId') exerciseId: string, @Param('courseId') courseId: string) {
    if (courseId === 'test') {
      return defaultScoreResponse;
    }
    return this.exercisesService.getScore({ where: { id: exerciseId } });
  }

  @Patch(':exerciseId/marks')
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async addMarks(
    @Param('courseId') courseId: string,
    @Param('exerciseId') exerciseId: string,
    @AnyValidBody() updateExerciseDto: UpdateExerciseDto,
  ) {
    // updateExerciseDto.courseId = courseId;
    if (courseId === 'test') {
      return; // Or return a custom response indicating that the operation was skipped
    }

    // ---- handle the typo ----
    if ('graphAnalaysis' in updateExerciseDto) {
      // @ts-ignore – we know this property only exists at runtime
      updateExerciseDto.graphAnalysis = (updateExerciseDto as any).graphAnalaysis;
      delete (updateExerciseDto as any).graphAnalaysis;
    }
    return await this.exercisesService.update(exerciseId, updateExerciseDto);
  }
}
