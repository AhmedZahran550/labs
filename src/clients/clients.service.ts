// src/clients/clients.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { DBService } from 'src/database/db.service';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { Client } from 'src/database/entities/clients.entity';
import { QueryConfig } from 'src/database/query-options';

export const CLIENT_PAGINATION_CONFIG: QueryConfig<Client> = {
  sortableColumns: [ 'createdAt'],
  defaultSortBy: [['createdAt', 'ASC']],
};
@Injectable()
export class ClientsService extends DBService<Client>{
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @Inject(CACHE_MANAGER) cacheManager: CacheStore
  ) {
    super(clientRepository,CLIENT_PAGINATION_CONFIG,cacheManager)
  }


}
