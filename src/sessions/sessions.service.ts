import { Injectable } from '@nestjs/common';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { FirestoreService } from '@common/firestore.service';
import { Timestamp } from 'firebase-admin/firestore';
import { Session } from 'src/database/entities/sessions.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DBService } from 'src/database/db.service';
import { QueryConfig } from 'src/database/query-options';

export const SESSIONS_PAGINATION_CONFIG: QueryConfig<Session> = {
  sortableColumns: ['createdAt'],
  defaultSortBy: [['createdAt', 'DESC']],
};
@Injectable()
  export class SessionsService extends DBService<Session, CreateSessionDto, UpdateSessionDto> {
    constructor(
      @InjectRepository(Session)
      private sessionsRepository: Repository<Session>,
    ) {
      super(sessionsRepository, SESSIONS_PAGINATION_CONFIG);
    }


}
