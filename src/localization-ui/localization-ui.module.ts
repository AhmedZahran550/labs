import { Module } from '@nestjs/common';
import { LocalizationUiService } from './localization-ui.service';
import { LocalizationUiController } from './localization-ui.controller';

@Module({
  controllers: [LocalizationUiController],
  providers: [LocalizationUiService]
})
export class LocalizationUiModule {}
