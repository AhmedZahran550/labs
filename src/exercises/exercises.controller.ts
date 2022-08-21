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
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { UseNotFoundInterceptor } from 'src/common/notFound.decorator';
import { User } from 'src/users/entities/user.entity';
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
  create(@Body() createExerciseDto: CreateExerciseDto) {
    return this.exercisesService.create(createExerciseDto);
  }

  @Post(':id')
  @Roles(Role.USER)
  createWithId(
    @Param('id') id: string,
    @Body() createExerciseDto: CreateExerciseDto,
    @AuthUser() user: User,
  ) {
    return this.exercisesService.set(id, createExerciseDto);
  }

  @Patch(':id')
  @Roles(Role.USER)
  // @UseHMAC()
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(
    @Param('id') id: string,
    @Body() updateExerciseDto: UpdateExerciseDto,
  ) {
    await this.exercisesService.patch(id, updateExerciseDto);
  }

  @Put(':id')
  put(@Param('id') id: string, @Body() exerciseDto: ExerciseDto) {
    return this.exercisesService.update(id, exerciseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.exercisesService.remove(id);
  }
}
