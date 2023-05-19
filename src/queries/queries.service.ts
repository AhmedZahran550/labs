import { APIOptions } from '@common/api.options';
import { FirestoreService } from '@common/firestore.service';
import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

import { Cache } from 'cache-manager';
import { CreateQueryDto } from './dto/create-query.dto';
import { UpdateQueryDto } from './dto/update-query.dto';

const QUERIES = 'queries';
export const QUERIES_CACHE_TTL = 1000 * 60 * 60; // in milliseconds
@Injectable()
export class QueriesService extends FirestoreService<
  CreateQueryDto,
  UpdateQueryDto
> {
  constructor(@Inject(CACHE_MANAGER) cacheManager: Cache) {
    super(QUERIES, cacheManager);
  }

  async findAll(options?: APIOptions) {
    const queries = await super.findAll({
      ...options,
      cache: {
        enabled: true,
        ttlInMillis: QUERIES_CACHE_TTL,
      },
    });
    return queries;
  }
  async findOne(id: string): Promise<CreateQueryDto> {
    return await super.findOne(id);
  }

  async create(createDto: Omit<CreateQueryDto, 'id'>): Promise<CreateQueryDto> {
    const newDto = await super.create(createDto);
    // await this.cacheManager.del(QUERIES_CACHE_KEY);
    return newDto;
  }
}
