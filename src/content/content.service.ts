import { Inject, Injectable } from '@nestjs/common';
import { FirestoreService } from '../common/firestore.service';
import { CreateContentDto } from './dto/create-content.dto';
import { CreateContentDtoV2 } from './dto/create-content.dtoV2';
import { UpdateContentDto } from './dto/update-content.dto';
import { Content } from 'src/database/entities/content.entity';
import { DBService } from 'src/database/db.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';

const CONTENT = 'content';

@Injectable()
export class ContentService  extends DBService<Content,   CreateContentDto|CreateContentDtoV2,
UpdateContentDto> {
  constructor(
    @InjectRepository(Content)
    private contentRepository: Repository<Content>,
    @Inject(CACHE_MANAGER)cacheManger:CacheStore
  ) {
    super(contentRepository,{}as any,cacheManger );
  }
}
