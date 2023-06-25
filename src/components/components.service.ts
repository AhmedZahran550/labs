import { Injectable } from '@nestjs/common';
import { CreateComponentDto } from './dto/create-component.dto';
import { UpdateComponentDto } from './dto/update-component.dto';
import { FirestoreService } from '@common/firestore.service';

const COMPONENTS = 'components';

@Injectable()
export class ComponentsService extends FirestoreService<
  CreateComponentDto,
  UpdateComponentDto
> {
  constructor() {
    super(COMPONENTS);
  }
}
