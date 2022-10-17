import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { SurveysService } from './surveys.service';
import { CreateSurveyDto } from './dto/create-survey.dto';
import { UpdateSurveyDto } from './dto/update-survey.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { CreateAnswersDto } from './dto/create-answers.dto';
import { User } from 'src/users/entities/user.entity';

@Controller('surveys')
@Roles(Role.ADMIN)
export class SurveysController {
  constructor(private readonly surveysService: SurveysService) {}

  @Post()
  create(@Body() createSurveyDto: CreateSurveyDto) {
    return this.surveysService.create(createSurveyDto);
  }

  @Get()
  findAll() {
    return this.surveysService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.surveysService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSurveyDto: UpdateSurveyDto) {
    return this.surveysService.update(id, updateSurveyDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.surveysService.remove(id);
  }

  @Post(':id/answers')
  @Roles(Role.USER)
  addAnswers(
    @Param('id') id: string,
    @Body() answersDto: CreateAnswersDto,
    @AuthUser() user: User,
  ) {
    answersDto.user = {
      id: user.id,
    };
    return this.surveysService.addAnswers(id, answersDto);
  }
}
