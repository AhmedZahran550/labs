import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
} from '@nestjs/common';
import { ScoresService } from './scores.service';
import { CreateScoreDto } from './dto/create-score.dto';
import { UpdateScoreDto } from './dto/update-score.dto';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import {
  ActionType,
  CreateScoreActionsDto,
} from './dto/create-score-actions.dto';
import { CreateScoreMarksDto } from './dto/create-score-marks-dto';

@Controller('scores')
@Roles(Role.ADMIN)
export class ScoresController {
  constructor(private readonly scoresService: ScoresService) {}

  @Post()
  create(@Body() createScoreDto: CreateScoreDto) {
    return this.scoresService.create(createScoreDto);
  }

  @Roles(Role.INSTRUCTOR)
  @Post(':id/actions')
  @HttpCode(200)
  createActions(
    @Param('id') id: string,
    @Body() createScoreActionDto: CreateScoreActionsDto,
  ) {
    if (createScoreActionDto.action === ActionType.reset) {
      return this.scoresService.reset(id);
    } else if (createScoreActionDto.action === ActionType.reassign) {
      return this.scoresService.reassign(id);
    }
  }

  @Get()
  findAll() {
    return this.scoresService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.scoresService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateScoreDto: UpdateScoreDto) {
    return this.scoresService.update(id, { ...updateScoreDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.scoresService.remove(id);
  }

  @Roles(Role.INSTRUCTOR)
  @Post(':id/marks')
  @HttpCode(200)
  updateMarks(
    @Param('id') id: string,
    @Body() scoreMarksDto: CreateScoreMarksDto,
  ) {
    return this.scoresService.updateMarks(scoreMarksDto);
  }
}
