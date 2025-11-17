import { Inject, Injectable } from '@nestjs/common';

import { CreateQueryDto } from './dto/create-query.dto';
import { UpdateQueryDto } from './dto/update-query.dto';
import { DBService } from 'src/database/db.service';
import { QueryEntity } from 'src/database/entities/query.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

const QUERIES = 'queries';
export const QUERIES_CACHE_TTL = 1000 * 60 * 60; // in milliseconds
@Injectable()
export class QueriesService extends DBService<QueryEntity, CreateQueryDto, UpdateQueryDto> {
  constructor(
    @InjectRepository(QueryEntity)
    private queryEntityRepository: Repository<QueryEntity>,
  ) {
    super(queryEntityRepository);
  }
}
