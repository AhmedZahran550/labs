import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { StepsService } from './steps.service';
import { UserDto } from '@common/models/user.model';
import { Content } from 'src/database/entities/content.entity';
import { Step } from './dto/create-experiment.dto';

@Controller('experiments/:id/steps')
@Roles(Role.ADMIN)
export class StepsController {
  constructor(private readonly stepsService: StepsService) {}

  @Get(':stepId')
  @UseNotFoundInterceptor()
  findOne(@Param('id') expId: string, @Param('stepId') stepId: string, @Query('mode') mode: string) {
    return this.stepsService.findOneStep(expId, stepId, mode, { enableCache: false });
  }

  @Get()
  @Roles(Role.LEARNER, Role.ADMIN, Role.INSTRUCTOR)
  async findAll(@Param('id') expId: string, @Query('mode') mode: string) {
    return await this.stepsService.findAllSteps(expId, mode, { enableCache: false });
  }

  @Post()
  add(@Param('id') expId: string, @Body() step: Step, @AuthUser() user: UserDto) {
    return this.stepsService.add(expId, step as any, user);
  }

  @Post('bulk')
  addbulk(@Param('id') expId: string, @Body() steps: Step[], @AuthUser() user: UserDto) {
    return this.stepsService.addBulk(expId, steps as any, user);
  }

  @Patch(':stepId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(@Param('id') id: string, @Param('stepId') stepId: string, @Body() updateStepDto: Step) {
    await this.stepsService.update(stepId, { order: updateStepDto, content: updateStepDto } as any);
  }

  @Delete(':stepId')
  delete(@Param('id') expId: string, @Param('stepId') stepId: string) {
    return this.stepsService.delete(stepId);
  }
}
