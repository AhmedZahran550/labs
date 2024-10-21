import { Module, forwardRef } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { CustomersModule } from '../customers/customers.module';
import { ProfileController } from './profile.controller';
import { UsersCSVUploadController } from './users-csv.controller';
import { UsersCSVService } from './users-csv.service';
@Module({
  imports:[forwardRef(() =>CustomersModule)],
  controllers: [UsersController, ProfileController, UsersCSVUploadController],
  providers: [UsersService, UsersCSVService],
  exports: [UsersService, UsersCSVService],
})
export class UsersModule {}
