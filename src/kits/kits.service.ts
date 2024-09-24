import { Inject, Injectable } from '@nestjs/common';
import { CreateKitDto } from './dto/create-kit.dto';
import { UpdateKitDto } from './dto/update-kit.dto';
import { FirestoreService } from '../common/firestore.service';
import { DBService } from 'src/database/db.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Kit } from 'src/database/entities/kit.entity';
import { QueryConfig } from 'src/database/query-options';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';

export const Kit_PAGINATION_CONFIG: QueryConfig<Kit> = {
  sortableColumns: ['createdAt'],
  defaultSortBy: [['createdAt', 'ASC']],
  relations: ['customer'],
  loadEagerRelations: true,
  select: ['customer.id'],
};
@Injectable()
export class KitsService extends DBService<Kit, CreateKitDto, UpdateKitDto> {
  constructor(
    @InjectRepository(Kit)
    private KitRepository: Repository<Kit>,
    @Inject(CACHE_MANAGER)cacheManger:CacheStore
  ) {
    super(KitRepository, Kit_PAGINATION_CONFIG,cacheManger,3600*24);
  }
  async addBulk(kits: CreateKitDto[], createdBy: string) {
    for (const kit of kits) {
      try {
        await this.create({ ...kit, createdBy } as any);
      } catch (error) {
        console.error(error);
        throw error;
      }
    }
  }
}
