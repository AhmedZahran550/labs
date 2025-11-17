import { Inject, Injectable } from '@nestjs/common';
import { CreateKitDto } from './dto/create-kit.dto';
import { UpdateKitDto } from './dto/update-kit.dto';
import { DBService } from 'src/database/db.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Kit } from 'src/database/entities/kit.entity';
import { QueryConfig } from 'src/database/query-options';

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
  ) {
    super(KitRepository, Kit_PAGINATION_CONFIG);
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
