import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { CourseLabsService } from 'src/courses/courseLabs.service';
import { CoursesService } from 'src/courses/courses.service';
import { CustomerUsersService } from 'src/customers/customerUsers.service';
import { CustomersService } from 'src/customers/customers.service';
import { UsersService } from 'src/users/users.service';
import { LicensesService } from './licenses.service';
import { UsersLicensesController } from './users-licenses.controller';

@Module({
  imports: [AuthModule],
  controllers: [UsersLicensesController],
  providers: [LicensesService, CustomersService, CourseLabsService, UsersService, CoursesService, CustomerUsersService],
})
export class LicensesModule {}
