import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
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
import { User } from 'src/users/entities/user.entity';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { AnyValidBody } from '../common/decorators/anyValidBody.decorator';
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
  findOne(
    @Param('id') id: string,
    @Query() options: ApiOptionsDto,
    @AuthUser() user: User,
  ) {
    return this.experimentsService.findOne(id, options, user);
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
  async update(
    @Param('id') id: string,
    @AnyValidBody()
    updateExperimentDto: UpdateExperimentDto,
  ) {
    await this.experimentsService.update(id, updateExperimentDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.experimentsService.remove(id);
  }
}
