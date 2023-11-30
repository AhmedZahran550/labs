import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
} from '@nestjs/common';
import { SurveysService } from './surveys.service';
import { CreateSurveyDto } from './dto/create-survey.dto';
import { UpdateSurveyDto } from './dto/update-survey.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { CreateAnswersDto } from './dto/create-answers.dto';
import { User } from 'src/auth/entities/user.entity';

@Controller('surveys')
@Roles(Role.ADMIN)
export class SurveysController {
  constructor(private readonly surveysService: SurveysService) {}

  @Post()
  create(
    @Body() createSurveyDto: CreateSurveyDto,
    @AuthUser() user: User,
    @Headers('sessionId') sessionId: string,
  ) {
    const dto = {
      ...createSurveyDto,
      user: {
        id: user.id,
      },
      sessionId,
    };
    return this.surveysService.create(dto);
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
    return this.surveysService.update(id, { ...updateSurveyDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.surveysService.remove(id);
  }

  @Post(':id/answers')
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  addAnswers(
    @Param('id') id: string,
    @Body() answersDto: CreateSurveyDto,
    @AuthUser() user,
  ) {
    answersDto.user = {
      id: user.id,
    };
    return this.surveysService.set(id, answersDto, { serializeObject: true });
  }
}
