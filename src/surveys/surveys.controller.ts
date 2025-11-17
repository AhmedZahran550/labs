import { Body, Controller, Delete, Get, Headers, Param, Patch, Post } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { UserDto } from 'src/common/models/user.model';
import { CreateSurveyDto } from './dto/create-survey.dto';
import { UpdateSurveyDto } from './dto/update-survey.dto';
import { SurveysService } from './surveys.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Cacheable } from '@decorators/cache.decorator';
import { QueryOptions } from 'src/database/query-options';

@Controller('surveys')
@Roles(Role.ADMIN)
export class SurveysController {
  constructor(private readonly surveysService: SurveysService) {}

  @Post()
  create(@Body() createSurveyDto: CreateSurveyDto, @AuthUser() user: UserDto, @Headers('sessionId') sessionId: string) {
    const dto = {
      ...createSurveyDto,
      user: {
        id: user.id,
      },
      experiment: {
        id: createSurveyDto.experimentId,
      },
      sessionId,
      createdBy: user.id,
    };
    return this.surveysService.create(dto);
  }

  @Get()
  @Cacheable({ key: 'surveys:all', ttl: 3600 })
  findAll(@Paginate() query: QueryOptions) {
    return this.surveysService.findAll(query);
  }

  @Get(':id')
  @Cacheable({ key: 'surveys:{{id}}', ttl: 3600 })
  findOne(@Param('id') id: string) {
    return this.surveysService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSurveyDto: UpdateSurveyDto) {
    return this.surveysService.update(id, { ...updateSurveyDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.surveysService.delete(id);
  }

  @Post(':id/answers')
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  addAnswers(@Param('id') id: string, @Body() answersDto: CreateSurveyDto, @AuthUser() user) {
    return this.surveysService.set({
      id,
      ...answersDto,
      user: { id: user.id },
      createdBy: user.id,
      experiment: {
        id: answersDto.experimentId,
      },
    } as any);
  }
}
