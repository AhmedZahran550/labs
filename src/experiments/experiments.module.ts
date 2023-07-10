import { Module, forwardRef } from '@nestjs/common';
import { CustomersModule } from 'src/customers/customers.module';
import { ExperimentsController } from './experiments.controller';
import { ExperimentsService } from './experiments.service';
import { StepsController } from './steps.controller';
import { StepsService } from './steps.service';
import { CoursesModule } from 'src/courses/courses.module';

@Module({
  imports: [CustomersModule, forwardRef(() => CoursesModule)],
  controllers: [StepsController, ExperimentsController],
  providers: [ExperimentsService, StepsService],
  exports: [ExperimentsService],
})
export class ExperimentsModule {}
