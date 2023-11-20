import { Module } from '@nestjs/common';
import { KitActivationsController } from './kit-activations.controller';
import { KitActivationsService } from './kit-activations.service';
import { KitsModule } from '../kits/kits.module';

@Module({
  imports: [KitsModule],
  controllers: [KitActivationsController],
  providers: [KitActivationsService],
})
export class KitActivationsModule {}
