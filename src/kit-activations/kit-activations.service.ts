import { BadRequestException, ConflictException, HttpException, Inject, Injectable } from '@nestjs/common';
import { ActivationBody, CreateActivationDto } from './dto/create-Activation.dto';
import { UpdateActivationDto } from './dto/update-Activation.dto';
import { Timestamp } from 'src/firebase';
import { KitsService } from './../kits/kits.service';
import { FirestoreService } from '../common/firestore.service';
import { APIOptions } from '../common/api.options';
import { UserDto } from '../common/models/user.model';
import { DBService } from 'src/database/db.service';
import { KitActivation } from 'src/database/entities/kit_activations.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryConfig } from 'src/database/query-options';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
 const KitActivation_PAGINATION_CONFIG: QueryConfig<KitActivation> = {
  sortableColumns: ['createdAt'],
  defaultSortBy: [['createdAt', 'ASC']],
  relations: ['user','kit'],
  loadEagerRelations: true,
};
@Injectable()
export class KitActivationsService extends DBService<KitActivation, CreateActivationDto, UpdateActivationDto> {
  constructor(
    @InjectRepository(KitActivation)
    private kitActivationRepository: Repository<KitActivation>,
    private kitsService: KitsService,
    @Inject(CACHE_MANAGER)cacheManger:CacheStore
  ) {
    super(kitActivationRepository,KitActivation_PAGINATION_CONFIG,cacheManger,3600*24);
  }
  async activate(createDto: Omit<ActivationBody, 'id'>, user: UserDto) {
    const kit = await this.kitsService.findOneBy({ where: { code: createDto.code }});
    if (!kit) throw new BadRequestException('Not Valid Activation Code', 'NOT_VALID_CODE');
    const activation = await this.findOneBy({where:{user:{id:user.id},kit} });
    if (activation) throw new ConflictException('already Activated');
    const doc = await this.create({
      user: { id: user.id },
      createdBy:user.id,
      kit,
    } as any);
    return { message: 'Activation success' };
  }
}
