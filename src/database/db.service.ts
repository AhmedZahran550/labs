import { NotFoundException, NotImplementedException } from '@nestjs/common';
import { FilterOperator, Paginated, paginate } from 'nestjs-paginate';
import { DeepPartial, FindManyOptions, FindOptionsWhere, In, Repository, SaveOptions } from 'typeorm';
import { handleError } from './db.errors';
import { BaseEntity } from './entities/base.entity';
import { Page, QueryConfig, QueryOptions } from './query-options';
import { v4 as uuid } from 'uuid';
import { FindOneOptions } from '../common/types/typeorm.types';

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
export abstract class DBService<T extends BaseEntity, D = T, U extends Partial<D> = Partial<D>> {
  constructor(
    protected repository: Repository<T>,
    protected queryConfig?: QueryConfig<T>,
  ) {
    this.queryConfig = {
      ...defaultQueryConfig,
      ...queryConfig,
    } as QueryConfig<T>;
  }
  async findAll(options: QueryOptions<T>): Promise<Page<T>> {
    try {
      if (this.queryConfig) {
        const result = await paginate(options, this.repository, { ...this.queryConfig, where: options?.where });
        return result;
      }
      throw new NotImplementedException('paginateConfig must be configured');
    } catch (error) {
      console.error(error);
      handleError(error);
    }
  }

  async findAllEntities(options?: FindManyOptions<T>) {
    try {
      const data = await this.repository.find(options);
      return data;
    } catch (error) {
      console.error(error);
      handleError(error);
    }
  }

  async findOne(id: string, options?: FindOneOptions<T>): Promise<T> {
    try {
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
      return entity;
    } catch (error) {
      handleError(error);
    }
  }

  async findOneOrFail(id: string, options?: FindOneOptions<T>): Promise<T> {
    try {
      let entity: T;
      const params: FindOneOptions<T> = {
        ...options,
        where: {
          ...options?.where,
          id: id as any,
        },
      };
      entity = await this.repository.findOneOrFail(params);
      return entity;
    } catch (error) {
      handleError(error);
    }
  }

  async findOneBy(options?: FindOneOptions<T>): Promise<T> {
    try {
      const entity = await this.repository.findOneOrFail({
        ...options,
      });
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
    } catch (error) {
      handleError(error);
    }
  }
}
