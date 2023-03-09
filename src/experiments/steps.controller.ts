import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Role } from '../auth/auth.model';
import { Roles } from '../auth/decorator';

import { Step } from './dto/create-experiment.dto';
import { StepsService } from './steps.service';

@Controller('experiments/:id/steps')
@Roles(Role.ADMIN)
export class StepsController {
  constructor(private readonly stepsService: StepsService) {}

  @Get(':stepId')
  @UseNotFoundInterceptor()
  findOne(
    @Param('id') id: string,
    @Param('stepId') stepId: string,
    @Query('mode') mode: string,
  ) {
    return this.stepsService.findOne(id, stepId, mode);
  }

  @Get()
  @Roles(Role.LEARNER, Role.USER)
  async findAll(@Param('id') id: string, @Query('mode') mode: string) {
    return await this.stepsService.findAll(id, mode);
  }

  @Post()
  add(@Param('id') id: string, @Body() step: Step) {
    return this.stepsService.add(id, step);
  }

  @Patch(':stepId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(
    @Param('id') id: string,
    @Param('stepId') stepId: string,
    @Body() updateStepDto: Step,
  ) {
    console.log({ id, stepId, updateStepDto });
    await this.stepsService.update(id, stepId, updateStepDto);
  }

  @Delete(':stepId')
  delete(@Param('id') id: string, @Param('stepId') stepId: string) {
    return this.stepsService.delete(id, stepId);
  }
}
