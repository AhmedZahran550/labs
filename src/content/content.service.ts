import { Injectable } from '@nestjs/common';
import { FirestoreService } from '../common/firestore.service';
import { CreateContentDto } from './dto/create-content.dto';
import { CreateContentDtoV2 } from './dto/create-content.dtoV2';
import { UpdateContentDto } from './dto/update-content.dto';

const CONTENT = 'content';

@Injectable()
export class ContentService extends FirestoreService<
  CreateContentDto|CreateContentDtoV2,
  UpdateContentDto
> {
  constructor() {
    super(CONTENT);
  }
}
