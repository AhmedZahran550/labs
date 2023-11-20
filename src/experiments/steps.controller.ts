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
    @Param('id') expId: string,
    @Param('stepId') stepId: string,
    @Query('mode') mode: string,
  ) {
    return this.stepsService.findOne(expId, stepId, mode);
  }

  @Get()
  @Roles(Role.LEARNER, Role.ADMIN, Role.INSTRUCTOR)
  async findAll(@Param('id') expId: string, @Query('mode') mode: string) {
    return await this.stepsService.findAll(expId, mode);
  }

  @Post()
  add(@Param('id') expId: string, @Body() step: Step) {
    return this.stepsService.add(expId, step);
  }

  @Post('bulk')
  addbulk(@Param('id') expId: string, @Body() steps: Step[]) {
    return this.stepsService.addBulk(expId, steps);
  }

  @Patch(':stepId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(
    @Param('id') id: string,
    @Param('stepId') stepId: string,
    @Body() updateStepDto: Step,
  ) {
    await this.stepsService.update(id, stepId, updateStepDto);
  }

  @Delete(':stepId')
  delete(@Param('id') expId: string, @Param('stepId') stepId: string) {
    return this.stepsService.delete(expId, stepId);
  }
}
