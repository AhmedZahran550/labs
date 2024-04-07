import { Module } from '@nestjs/common';
import { LicensesService } from './licenses.service';
import { LicensesController } from './licenses.controller';
import { UsersLicensesController } from './users-licenses.controller';
import { CustomersService } from 'src/customers/customers.service';
import { CourseLabsService } from 'src/courses/courseLabs.service';
import { UsersService } from 'src/users/users.service';
import { CoursesService } from 'src/courses/courses.service';
import { CustomerUsersService } from 'src/customers/customerUsers.service';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [LicensesController, UsersLicensesController],
  providers: [LicensesService, CustomersService, CourseLabsService, UsersService, CoursesService, CustomerUsersService],
})
export class LicensesModule {}
