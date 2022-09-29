import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { User } from '../users/entities/user.entity';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { ExerciseDto } from './dto/put-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ExercisesService } from './exercises.service';

@Controller('exercises')
@Roles(Role.ADMIN)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  findAll() {
    return this.exercisesService.findAll();
  }

  @Get(':id')
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string) {
    return this.exercisesService.findOne(id);
  }

  @Post()
  @Roles(Role.USER)
  create(@Body() createExerciseDto: CreateExerciseDto, @AuthUser() user: User) {
    return this.exercisesService.create(
      this.addUserData(createExerciseDto, user),
    );
  }

  @Post(':id')
  @Roles(Role.USER)
  createWithId(
    @Param('id') id: string,
    @Body() createExerciseDto: CreateExerciseDto,
    @AuthUser() user: User,
  ) {
    return this.exercisesService.set(
      id,
      this.addUserData(createExerciseDto, user),
    );
  }

  @Put(':id')
  put(@Param('id') id: string, @Body() exerciseDto: ExerciseDto) {
    return this.exercisesService.update(id, exerciseDto);
  }

  @Patch(':id')
  @Roles(Role.USER)
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(
    @Param('id') id: string,
    @Body() updateExerciseDto: UpdateExerciseDto,
  ) {
    console.log(JSON.stringify(updateExerciseDto));
    await this.exercisesService.patch(id, updateExerciseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.exercisesService.remove(id);
  }

  private addUserData(obj: CreateExerciseDto, user?: User) {
    return !!user
      ? ({
          ...obj,
          user: {
            id: user?.id,
          },
        } as CreateExerciseDto)
      : obj;
  }
}
