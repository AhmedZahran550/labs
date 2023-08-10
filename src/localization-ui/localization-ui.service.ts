import { Injectable } from '@nestjs/common';
import { FirestoreService } from '../common/firestore.service';
import { CreateLocalizationUiDto } from './dto/create-localization-ui.dto';
import { UpdateLocalizationUiDto } from './dto/update-localization-ui.dto';

const LOCALIZATION = 'localization';

@Injectable()
export class LocalizationUiService extends FirestoreService<
  CreateLocalizationUiDto,
  UpdateLocalizationUiDto
> {
  constructor() {
    super(LOCALIZATION);
  }


  
}
