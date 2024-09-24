import { Module, forwardRef } from '@nestjs/common';
import { UsersModule } from 'src/users/users.module';
import { ReportsModule } from './../reports/reports.module';
import { ExperimentsModule } from 'src/experiments/experiments.module';
import { CustomersService } from './customers.service';
import { CustomerUsersService } from './customerUsers.service';
import { QuestionsBankService } from './questions-bank/questions-bank.service';
import { ClassesModule } from '../classes/classes.module';
import { CustomersReportsController } from './customerReports.controller';
import { CustomersController } from './customers.controller';
import { CustomerUsersController } from './customerUsers.controller';
import { QuestionsBankController } from './questions-bank/questions-bank.controller';
import { CustomerLabsController } from './customersLabs.controller';
import { CustomerClassesController } from './customerClasses.controller';

@Module({
  imports: [
    UsersModule,
    ReportsModule,
    forwardRef(() => ExperimentsModule),
    forwardRef(() => ClassesModule),
  ],
  controllers: [
    CustomersController,
    CustomerUsersController,
    CustomersReportsController,
    QuestionsBankController,
    CustomerLabsController,
    CustomerClassesController,
  ],
  providers: [
    CustomersService,
    CustomerUsersService,
    QuestionsBankService,
  ],
  exports: [CustomersService],
})
export class CustomersModule {}
