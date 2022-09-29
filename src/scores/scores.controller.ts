import { Controller, Get, Param } from '@nestjs/common';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { ScoresService } from './scores.service';

@Controller('exercises/:id/score')
export class ScoresController {
  constructor(private readonly scoresService: ScoresService) {}

  @Get()
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string) {
    return this.scoresService.findOne(id);
  }
}
