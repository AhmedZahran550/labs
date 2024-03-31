import { Injectable } from '@nestjs/common';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { FirestoreService } from '@common/firestore.service';
import { Timestamp } from 'firebase-admin/firestore';

const SESSIONS = 'sessions';
@Injectable()
export class SessionsService extends FirestoreService<
  CreateSessionDto,
  UpdateSessionDto
> {

  constructor() {
    super(SESSIONS);
  }

  async set(
    id: string,
    createDto: CreateSessionDto,
  ): Promise<CreateSessionDto> {
    const timestamp = Timestamp.now();
    await this.collection.doc(id).set({ ...createDto, timestamp });
    return createDto;
  }
}
