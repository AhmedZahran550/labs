import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Controller, Get, Param } from '@nestjs/common';
import { ExercisesService } from './exercises.service';

@Controller('exercises/:id/score')
export class ScoresController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string) {
    return this.exercisesService.getScore(id);
  }
}
