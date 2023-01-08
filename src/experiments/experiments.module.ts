import { Module } from '@nestjs/common';
import { CustomersModule } from 'src/customers/customers.module';
import { ExperimentsController } from './experiments.controller';
import { ExperimentsService } from './experiments.service';
import { StepsController } from './steps.controller';
import { StepsService } from './steps.service';

@Module({
  imports: [CustomersModule],
  controllers: [StepsController, ExperimentsController],
  providers: [ExperimentsService, StepsService],
  exports: [ExperimentsService],
})
export class ExperimentsModule {}
