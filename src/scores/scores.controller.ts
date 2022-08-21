import { Controller, Get, Param } from '@nestjs/common';
import { ScoresService } from './scores.service';

@Controller('exercises/:id/score')
export class ScoresController {
  constructor(private readonly scoresService: ScoresService) {}

  @Get()
  findOne(@Param('id') id: string) {
    return this.scoresService.findOne(id);
  }
}
