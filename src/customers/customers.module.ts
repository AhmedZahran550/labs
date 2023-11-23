import { Module } from '@nestjs/common';
import { UsersModule } from 'src/users/users.module';
import { CustomersReportsController } from './customerReports.controller';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { CustomerUsersController } from './customerUsers.controller';
import { CustomerUsersService } from './customerUsers.service';
import { ReportsModule } from './../reports/reports.module';
import { QuestionsBankController } from './questions-bank/questions-bank.controller';
import { QuestionsBankService } from './questions-bank/questions-bank.service';

@Module({
  imports: [UsersModule, ReportsModule],
  controllers: [
    CustomersController,
    CustomerUsersController,
    CustomersReportsController,
    QuestionsBankController
  ],
  providers: [CustomersService, CustomerUsersService,QuestionsBankService],
  exports: [CustomersService],
})
export class CustomersModule {}
