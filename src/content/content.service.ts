import { Injectable } from '@nestjs/common';
import { FirestoreService } from '../common/firestore.service';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';

const CONTENT = 'content';

@Injectable()
export class ContentService extends FirestoreService<
  CreateContentDto,
  UpdateContentDto
> {
  constructor() {
    super(CONTENT);
  }
}
