import { Module } from '@nestjs/common';
import { ExperimentsService } from './experiments.service';
import { ExperimentsController } from './experiments.controller';
import { StepsService } from './steps.service';
import { StepsController } from './steps.controller';

@Module({
  controllers: [StepsController, ExperimentsController],
  providers: [ExperimentsService, StepsService],
})
export class ExperimentsModule {}
