import { Paginate as PPaginate, PaginateConfig, PaginateQuery, Paginated } from 'nestjs-paginate';
import { FindOptionsWhere, FindManyOptions } from 'typeorm';
import { FindOneOptions } from '../common/types/typeorm.types';

export interface QueryOptions<T = any> extends PaginateQuery {
  where?: FindOptionsWhere<T>;
  disableCache?: boolean;
}

export interface QueryConfig<T> extends PaginateConfig<T> {}

export interface Page<T> extends Paginated<T> {}

export const Paginate = PPaginate;
