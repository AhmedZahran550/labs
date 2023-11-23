import { Injectable } from '@nestjs/common';
import { CreateKitDto } from './dto/create-kit.dto';
import { UpdateKitDto } from './dto/update-kit.dto';
import { FirestoreService } from '../common/firestore.service';

const KITS ="kits"
@Injectable()
export class KitsService extends FirestoreService<CreateKitDto,UpdateKitDto> {
  constructor () {
    super(KITS)
  }
  async addBulk(kits: CreateKitDto[]) {
    try {
      for (const kit of kits) {
        await this.create(kit);
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}
