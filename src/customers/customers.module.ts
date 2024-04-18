import { Module } from '@nestjs/common';
import { UsersModule } from 'src/users/users.module';
import { CustomersReportsController } from './customerReports.controller';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { CustomerUsersController } from './customerUsers.controller';
import { CustomerGroupsController } from './customer-groups.controller';
import { CustomerUsersService } from './customerUsers.service';
import { CustomerGroupsService } from './customer-groups.service';
import { ReportsModule } from './../reports/reports.module';
import { QuestionsBankController } from './questions-bank/questions-bank.controller';
import { QuestionsBankService } from './questions-bank/questions-bank.service';

@Module({
  imports: [UsersModule, ReportsModule],
  controllers: [
    CustomersController,
    CustomerUsersController,
    CustomersReportsController,
    QuestionsBankController,
    CustomerGroupsController
  ],
  providers: [CustomersService, CustomerUsersService,QuestionsBankService, CustomerGroupsService],
  exports: [CustomersService, CustomerGroupsService],
})
export class CustomersModule {}
