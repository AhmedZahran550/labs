import { AnyValidBody } from '@decorators/anyValidBody.decorator';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Controller, Delete, Get, Headers, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { UserDto } from '../common/models/user.model';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ExercisesService } from './exercises.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { QueryOptions } from 'src/database/query-options';

@Controller('exercises')
@Roles(Role.ADMIN)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  findAll(@Paginate() query: QueryOptions) {
    return this.exercisesService.findAll(query);
  }

  @Get(':id')
  @UseNotFoundInterceptor()
  @Roles(Role.INSTRUCTOR)
  findOne(@Param('id') id: string) {
    return this.exercisesService.findOne(id, { loadRelationIds: true });
  }

  @Post(':id')
  @Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LEARNER)
  createWithId(
    @Param('id') id: string,
    @AnyValidBody() createExerciseDto: CreateExerciseDto,
    @AuthUser() user: UserDto,
    @Headers('sessionId') sessionId: string,
  ) {
    sessionId && (createExerciseDto.sessionId = sessionId);
    return this.exercisesService.setEx(
      id,
      {
        ...createExerciseDto,
      },
      user,
    );
  }

  @Patch(':id')
  @Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LEARNER)
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(
    @Param('id') id: string,
    @AnyValidBody() updateExerciseDto: UpdateExerciseDto,
    @AuthUser() user: UserDto,
  ) {
    await this.exercisesService.update(id, updateExerciseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.exercisesService.delete(id);
  }

  @Get('/:id/score')
  @Roles(Role.INSTRUCTOR, Role.ADMIN, Role.LEARNER)
  @UseNotFoundInterceptor()
  getScore(@Param('id') id: string) {
    return this.exercisesService.getScore({ where: { id } });
  }
}
