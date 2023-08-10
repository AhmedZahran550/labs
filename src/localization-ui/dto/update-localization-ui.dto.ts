import { PartialType } from '@nestjs/mapped-types';
import { CreateLocalizationUiDto } from './create-localization-ui.dto';

export class UpdateLocalizationUiDto extends PartialType(CreateLocalizationUiDto) {}
