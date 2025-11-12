import { NotFoundException, NotImplementedException } from '@nestjs/common';
import { FilterOperator, Paginated, paginate } from 'nestjs-paginate';
import { DeepPartial, FindManyOptions, FindOptionsWhere, In, Repository, SaveOptions } from 'typeorm';
import { handleError } from './db.errors';
import { BaseEntity } from './entities/base.entity';
import { FindAllOptions, FindOneEntityOptions, Page, QueryConfig, QueryOptions } from './query-options';
import { v4 as uuid } from 'uuid';
import { FindOneOptions } from '../common/types/typeorm.types';
import { CacheStore } from '@nestjs/cache-manager';

export const defaultQueryConfig: QueryConfig<any> = {
  filterableColumns: {
    createdBy: [FilterOperator.EQ],
    courseType: [FilterOperator.EQ],
  },
  sortableColumns: ['createdAt'],
  maxLimit: 100,
  defaultLimit: 10,
  // defaultSortBy: [['createdAt', 'DESC']],
};
type RedisTTL = {
  ttl: number;
};
type CacheOptions<T> = QueryOptions<T> | FindAllOptions<T> | FindOneEntityOptions<T>;
const DEFAULT_CACHE_TTL = 60 * 60; // Time-to-live in seconds (1 h)
export abstract class DBService<T extends BaseEntity, D = T, U extends Partial<D> = Partial<D>> {
  private TTL: number | RedisTTL;
  constructor(
    protected repository: Repository<T>,
    protected queryConfig?: QueryConfig<T>,
    protected readonly cacheManager?: CacheStore,
    private readonly timeToLive?: number, //Time-to-live in seconds
  ) {
    this.queryConfig = {
      ...defaultQueryConfig,
      ...queryConfig,
    } as QueryConfig<T>;
    this.TTL =
      process.env.CACHE_STORE === 'redis'
        ? { ttl: timeToLive ?? DEFAULT_CACHE_TTL }
        : timeToLive
          ? timeToLive * 1000
          : DEFAULT_CACHE_TTL * 1000;
  }
  async findAll(options: QueryOptions<T>): Promise<Page<T>> {
    const cacheKey = this.generateCacheKey(options);
    const cachedData = (await this.getCachedData(cacheKey, options)) as Paginated<T>;
    if (cachedData) {
      return cachedData;
    }
    try {
      if (this.queryConfig) {
        const result = await paginate(options, this.repository, { ...this.queryConfig, where: options?.where });
        await this.setCachedData(cacheKey, result, options);
        return result;
      }
      throw new NotImplementedException('paginateConfig must be configured');
    } catch (error) {
      console.error(error);
      handleError(error);
    }
  }

  async findAllEntities(options?: FindAllOptions<T>) {
    const cacheKey = this.generateCacheKey(options);
    const cachedData = (await this.getCachedData(cacheKey, options)) as T[];
    if (cachedData) {
      return cachedData;
    }
    try {
      const data = await this.repository.find(options);
      await this.setCachedData(cacheKey, data, options);
      return data;
    } catch (error) {
      console.error(error);
      handleError(error);
    }
  }

  async findOne(id: string, options?: FindOneEntityOptions<T>): Promise<T> {
    try {
      const cacheKey = this.generateCacheKey(options, id);
      const cachedData = (await this.getCachedData(cacheKey, options)) as T;
      if (cachedData) {
        return cachedData;
      }
      let entity: T;
      const params: FindOneOptions<T> = {
        ...options,
        where: {
          ...options?.where,
          id: id as any,
        },
      };
      if (options?.findOrFail) {
        entity = await this.repository.findOneOrFail(params);
      } else {
        entity = await this.repository.findOne(params);
      }
      await this.setCachedData(cacheKey, entity, options);
      return entity;
    } catch (error) {
      handleError(error);
    }
  }

  async findOneOrFail(id: string, options?: FindOneEntityOptions<T>): Promise<T> {
    try {
      const cacheKey = this.generateCacheKey(options, id);
      const cachedData = (await this.getCachedData(cacheKey, options)) as T;
      if (cachedData) {
        return cachedData;
      }
      let entity: T;
      const params: FindOneOptions<T> = {
        ...options,
        where: {
          ...options?.where,
          id: id as any,
        },
      };
      entity = await this.repository.findOneOrFail(params);
      await this.setCachedData(cacheKey, entity, options);
      return entity;
    } catch (error) {
      handleError(error);
    }
  }

  async findOneBy(options?: FindOneEntityOptions<T>): Promise<T> {
    try {
      const cacheKey = this.generateCacheKey(options);
      const cachedData = (await this.getCachedData(cacheKey, options)) as T;
      if (cachedData) {
        return cachedData;
      }
      const entity = await this.repository.findOneOrFail({
        ...options,
      });
      await this.setCachedData(cacheKey, entity, options);
      return entity;
    } catch (error) {
      handleError(error);
    }
  }

  async findManyByIds(ids: string[], options?: FindOneOptions<T>): Promise<T[]> {
    try {
      const entity = await this.repository.find({
        ...options,
        where: {
          id: In(ids) as any,
        },
      });
      return entity;
    } catch (error) {
      console.error('code', error.code);
      handleError(error);
    }
  }

  async set(data: D): Promise<T> {
    try {
      const entity = this.repository.create(data as any as T);
      const newEntity = await this.repository.save(entity);
      await this.flushingCache();
      return newEntity;
    } catch (error) {
      handleError(error);
    }
  }

  async create(data: Omit<D, 'id'>): Promise<T> {
    try {
      const uid = uuid();
      const entity = this.repository.create({ ...data, id: uid } as any as T);
      const newEntity = await this.repository.save(entity);
      await this.flushingCache();
      return newEntity;
    } catch (error) {
      handleError(error);
    }
  }

  async update(id: string, data: U, options?: FindOneOptions<T>): Promise<T> {
    try {
      const entity = await this.findOne(id, options);
      if (!entity) {
        throw new NotFoundException('Resource Not Found');
      }
      const mergeEntity = this.repository.merge(entity, data as any as DeepPartial<T>);
      await this.flushingCache();
      return await this.repository.save(mergeEntity);
    } catch (error) {
      handleError(error);
    }
  }

  async getCount(options?: FindManyOptions<T>) {
    return await this.repository.count(options);
  }

  async delete(id: string, options?: FindOneOptions<T>): Promise<void> {
    try {
      await this.repository.delete({
        ...options?.where,
        id: id,
      });
      await this.flushingCache();
    } catch (error) {
      handleError(error);
    }
  }

  //TODO remove and add as options
  async softDelete(id: string): Promise<void> {
    try {
      const entity = await this.findOne(id, {});
      if (!entity) {
        throw new NotFoundException();
      }
      await this.repository.softDelete(id);
      await this.flushingCache();
    } catch (error) {
      handleError(error);
    }
  }

  private async flushingCache() {
    if (!!this.cacheManager) {
      const keys = await (this.cacheManager as any).store.keys();
      const collectionCaches = keys.filter((key: string) => key.startsWith(this.repository.metadata.name));
      if (collectionCaches.length > 0) await (this.cacheManager as any).store.mdel(...collectionCaches);
    }
  }

  private generateCacheKey(options?: CacheOptions<T>, id?: string): string {
    const key = [`${this.repository.metadata.name}`, `options:${JSON.stringify(options || {})}`, `id:${id ?? ''}`];
    return key.join('::');
  }

  private async getCachedData(cacheKey: string, options?: CacheOptions<T>) {
    if (!!this.cacheManager && options?.enableCache) {
      const cachedItems = await this.cacheManager.get(cacheKey);
      if (cachedItems) {
        return cachedItems;
      }
    }
    return null;
  }

  private async setCachedData(
    cacheKey: string,
    data?: T | T[] | Paginated<T>,
    options?: CacheOptions<T>,
  ): Promise<void> {
    if (!!this.cacheManager && options?.enableCache) {
      await this.cacheManager.set(cacheKey, data ?? {}, options?.ttl * 1000 || this.TTL);
    }
  }
}
