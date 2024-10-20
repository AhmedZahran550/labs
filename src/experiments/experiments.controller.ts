import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Put, Query } from '@nestjs/common';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { UserDto } from 'src/common/models/user.model';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { AnyValidBody } from '../common/decorators/anyValidBody.decorator';
import { ApiOptionsDto } from './dto/api-options.dto';
import { CreateExperimentDto } from './dto/create-experiment.dto';
import { ExperimentService } from './experiments.service';

@Controller('experiments')
@Roles(Role.ADMIN)
export class ExperimentsController {
  constructor(private readonly DBexperimentsService: ExperimentService) {}

  @Get(':id')
  @Roles(Role.LEARNER, Role.ADMIN, Role.INSTRUCTOR)
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string, @Query() options: ApiOptionsDto, @AuthUser() user: UserDto) {
    return this.DBexperimentsService.findOneEx(id, options, user);
  }

  @Put(':id')
  put(@Param('id') id: string, @AnyValidBody() createExperimentDto: CreateExperimentDto, @AuthUser() user: UserDto) {
    //this.experimentsService.set(id, createExperimentDto); Commented because it affects the dev database
    //const { key, name } = createExperimentDto;
    return this.DBexperimentsService.putExperiment(id, user.id, { ...createExperimentDto } as any);
  }

  @Get()
  async findAll(@Paginate() query: PaginateQuery) {
    return await this.DBexperimentsService.findAll({ ...query, enableCache: true, ttl: 3600 * 24 });
  }

  //TODO handle the update of the lap to handle the content update

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.DBexperimentsService.delete(id);
  }
}
