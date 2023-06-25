import { AnyValidBody } from '@decorators/anyValidBody.decorator';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateExerciseDto } from 'src/exercises/dto/create-exercise.dto';
import { UpdateExerciseDto } from 'src/exercises/dto/update-exercise.dto';
import { ExercisesService } from 'src/exercises/exercises.service';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { User } from '../auth/entities/user.entity';
import { CoursesService } from './courses.service';

@Controller('courses/:courseId/exercises')
@Roles(Role.ADMIN)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService , private readonly _CoursesService:CoursesService) {}

  // @Get(':exerciseId')
  // @UseNotFoundInterceptor()
  // findOne(
  //   @Param('courseId') courseId: string,
  //   @Param('exerciseId') exerciseId: string,
  // ) {
  //   return this.exercisesService.findOne(exerciseId);
  // }

  // @Post()
  // @Roles(Role.USER)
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

  @Post(':exerciseId')
  @Roles(Role.USER)
  createWithId(
    @Param('courseId') courseId: string,
    @Param('exerciseId') exerciseId: string,
    @AnyValidBody() createExerciseDto: CreateExerciseDto,
    @AuthUser() user: User,
  ) {
    createExerciseDto.courseId = courseId;
    return this.exercisesService.set(
      exerciseId,
      this.addUserData(createExerciseDto, user),
    );
  }

  @Patch(':exerciseId')
  @Roles(Role.USER)
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(
    @Param('courseId') courseId: string,
    @Param('exerciseId') exerciseId: string,
    @AnyValidBody() updateExerciseDto: UpdateExerciseDto,
  ) {
    // updateExerciseDto.courseId = courseId;
    await this.exercisesService.update(exerciseId, updateExerciseDto);
  }

  @Get('/:exerciseId/score')
  @UseNotFoundInterceptor()
  @Roles(Role.USER)
 async getScore(
    @Param('courseId') courseId: string,
    @Param('exerciseId') exerciseId: string,
  ) {
    const weights =(await this._CoursesService.findOne(courseId)).weights
    return this.exercisesService.getScore(exerciseId,weights);
  }

  private addUserData(obj: any, user?: User) {
    const name = user.firstName
      ? user.firstName + ' ' + user.lastName
      : user.email;
    return {
      ...obj,
      user: {
        id: user.id,
        displayName: user.displayName ?? name,
      },
    } as CreateExerciseDto;
  }
}
