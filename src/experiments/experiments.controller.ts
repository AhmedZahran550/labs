import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Put,
  Query,
} from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { Roles } from 'src/auth/decorator';
import { AnyValidBody } from 'src/common/anyValidBody.decorator';
import { UseNotFoundInterceptor } from 'src/common/notFound.decorator';
import { ApiOptionsDto } from './dto/api-options.dto';
import { CreateExperimentDto } from './dto/create-experiment.dto';
import { UpdateExperimentDto } from './dto/update-experiment.dto';
import { ExperimentsService } from './experiments.service';
import { StepsService } from './steps.service';

@Controller('experiments')
@Roles(Role.ADMIN)
export class ExperimentsController {
  constructor(
    private readonly experimentsService: ExperimentsService,
    private readonly stepsService: StepsService,
  ) {}

  @Get(':id')
  @Roles(Role.LEARNER, Role.USER)
  @UseNotFoundInterceptor()
  findOne(@Param('id') id: string, @Query() options: ApiOptionsDto) {
    return this.experimentsService.findOne(id, options);
  }

  @Put(':id')
  create(
    @Param('id') id: string,
    @AnyValidBody() createExperimentDto: CreateExperimentDto,
  ) {
    return this.experimentsService.set(id, createExperimentDto);
  }

  @Get()
  async findAll() {
    return await this.experimentsService.findAll();
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  update(
    @Param('id') id: string,
    @AnyValidBody()
    updateExperimentDto: UpdateExperimentDto,
  ) {
    return this.experimentsService.update(id, updateExperimentDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.experimentsService.remove(id);
  }
}
