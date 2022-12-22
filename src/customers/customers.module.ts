import { Module } from '@nestjs/common';
import { UsersModule } from 'src/users/users.module';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { CustomerUsersController } from './customerUsers.controller';
import { CustomerUsersService } from './customerUsers.service';

@Module({
  imports: [UsersModule],
  controllers: [CustomersController, CustomerUsersController],
  providers: [CustomersService, CustomerUsersService],
  exports: [CustomersService],
})
export class CustomersModule {}
