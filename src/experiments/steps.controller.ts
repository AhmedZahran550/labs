import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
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
  findOne(@Param('id') id: string, @Param('stepId') stepId: string) {
    return this.stepsService.findOne(id, stepId);
  }

  @Get()
  async findAll(@Param('id') id: string) {
    return await this.stepsService.findAll(id);
  }

  @Post()
  add(@Param('id') id: string, @Body() step: Step) {
    console.log({ id });
    return this.stepsService.add(id, step);
  }
  @Delete(':stepId')
  delete(@Param('id') id: string, @Param('stepId') stepId: string) {
    console.log({ id });
    return this.stepsService.delete(id, stepId);
  }
}
