import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { CoursesLabsService } from 'src/courses/courseLabs.service';
import { CoursesService } from 'src/courses/courses.service';
import { CustomerUsersService } from 'src/customers/customerUsers.service';
import { CustomersService } from 'src/customers/customers.service';
import { UsersService } from 'src/users/users.service';
import { LicensesService } from './licenses.service';
import { UsersLicensesController } from './users-licenses.controller';
import { CustomersModule } from 'src/customers/customers.module';
import { ExperimentsModule } from 'src/experiments/experiments.module';
import { CoursesModule } from 'src/courses/courses.module';

@Module({
  imports: [AuthModule, CustomersModule, ExperimentsModule, forwardRef(() => CoursesModule)],
  controllers: [UsersLicensesController],
  providers: [
    LicensesService,
    CustomersService,
    CoursesLabsService,
    UsersService,
    CoursesService,
    CustomerUsersService,
  ],
})
export class LicensesModule {}
