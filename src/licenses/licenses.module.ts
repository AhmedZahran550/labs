import { Module } from '@nestjs/common';
import { LicensesService } from './licenses.service';
import { LicensesController } from './licenses.controller';
import { UsersLicensesController } from './users-licenses.controller';

@Module({
  controllers: [LicensesController, UsersLicensesController],
  providers: [LicensesService],
})
export class LicensesModule {}
