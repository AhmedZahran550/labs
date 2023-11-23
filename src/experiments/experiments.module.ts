import { Module, forwardRef } from '@nestjs/common';
import { CustomersModule } from 'src/customers/customers.module';
import { ExperimentsController } from './experiments.controller';
import { ExperimentsService } from './experiments.service';
import { StepsController } from './steps.controller';
import { StepsService } from './steps.service';
import { CoursesModule } from 'src/courses/courses.module';
import { ScoresModule } from './../scores/scores.module';
import { PostquizController } from './postquiz.controller';
import { PostquizService } from './postquiz.service';

@Module({
  imports: [CustomersModule, forwardRef(() => CoursesModule), ScoresModule],
  controllers: [StepsController, ExperimentsController,PostquizController],
  providers: [ExperimentsService, StepsService,PostquizService],
  exports: [ExperimentsService,PostquizService],
})
export class ExperimentsModule {}
