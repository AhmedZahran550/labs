import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateTestDto } from './dto/create-test.dto';
import { UpdateTestDto } from './dto/update-test.dto';

@Injectable()
export class TestsService extends FirestoreService<
  CreateTestDto,
  UpdateTestDto
> {
  constructor() {
    super('test');
  }
}
