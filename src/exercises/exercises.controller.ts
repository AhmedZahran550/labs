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
import { AuthUser, Public } from 'src/auth/decorator';
import { AnyValidBody } from 'src/common/anyValidBody.decorator';
import { UseNotFoundInterceptor } from 'src/common/notFound.decorator';
import { PayloadExistsPipe } from 'src/common/payloadExists.pipe';
import { User } from 'src/users/entities/user.entity';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { ExerciseDto } from './dto/put-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { ExercisesService } from './exercises.service';

@Controller('exercises')
// @Roles(Role.ADMIN)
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

  @Public()
  @Post()
  create(@AnyValidBody() createExerciseDto: CreateExerciseDto) {
    return this.exercisesService.create(createExerciseDto);
  }

  @Public()
  @Post(':id')
  createWithId(
    @Param('id') id: string,
    @AnyValidBody() createExerciseDto: CreateExerciseDto,
    @AuthUser() user: User,
  ) {
    return this.exercisesService.set(id, createExerciseDto);
  }

  @Public()
  @Patch(':id')
  // @UseHMAC()
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(
    @Param('id') id: string,
    @AnyValidBody() updateExerciseDto: UpdateExerciseDto,
  ) {
    await this.exercisesService.patch(id, updateExerciseDto);
  }

  @Put(':id')
  put(@Param('id') id: string, @AnyValidBody() exerciseDto: ExerciseDto) {
    return this.exercisesService.update(id, exerciseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.exercisesService.remove(id);
  }
}
