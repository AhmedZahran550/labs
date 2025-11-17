import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { UseNotFoundInterceptor } from '@decorators/notFound.decorator';
import { Role } from '../auth/auth.model';
import { AuthUser, Roles } from '../auth/decorator';
import { StepsService } from './steps.service';
import { UserDto } from '@common/models/user.model';
import { Step } from './dto/create-experiment.dto';
import { Cacheable, CacheEvict } from '@decorators/cache.decorator';

@Controller('experiments/:id/steps')
@Roles(Role.ADMIN)
export class StepsController {
  constructor(private readonly stepsService: StepsService) {}

  @Get(':stepId')
  @UseNotFoundInterceptor()
  @Cacheable({ key: 'experiments:{{id}}:steps:{{stepId}}', ttl: 3600 })
  findOne(@Param('id') expId: string, @Param('stepId') stepId: string, @Query('mode') mode: string) {
    return this.stepsService.findOneStep(expId, stepId, mode);
  }

  @Get()
  @Roles(Role.LEARNER, Role.ADMIN, Role.INSTRUCTOR)
  @Cacheable({ key: 'experiments:{{id}}:steps:all', ttl: 3600 })
  async findAll(@Param('id') expId: string, @Query('mode') mode: string) {
    return await this.stepsService.findAllSteps(expId, mode);
  }

  @Post()
  @CacheEvict('experiments:{{id}}:steps:{{stepId}}', 'experiments:{{id}}:steps:all')
  add(@Param('id') expId: string, @Body() step: Step, @AuthUser() user: UserDto) {
    return this.stepsService.add(expId, step as any, user);
  }

  @Post('bulk')
  @CacheEvict('experiments:{{id}}:steps:all')
  addbulk(@Param('id') expId: string, @Body() steps: Step[], @AuthUser() user: UserDto) {
    return this.stepsService.addBulk(expId, steps as any, user);
  }

  @Patch(':stepId')
  @CacheEvict('experiments:{{id}}:steps:{{stepId}}', 'experiments:{{id}}:steps:all')
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(@Param('id') id: string, @Param('stepId') stepId: string, @Body() updateStepDto: Step) {
    await this.stepsService.update(stepId, { order: updateStepDto, content: updateStepDto } as any);
  }

  @Delete(':stepId')
  @CacheEvict('experiments:{{id}}:steps:{{stepId}}', 'experiments:{{id}}:steps:all')
  delete(@Param('id') expId: string, @Param('stepId') stepId: string) {
    return this.stepsService.delete(stepId);
  }
}
