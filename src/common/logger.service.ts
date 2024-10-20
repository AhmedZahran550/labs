import { Injectable ,Scope, ConsoleLogger} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DBService } from '../database/db.service';
import { QueryConfig } from '../database/query-options';
import { FilterOperator } from 'nestjs-paginate';
import { Log } from 'src/database/entities/log.entity';

const logQueryConfig: QueryConfig<Log> = {
  relations: ['user'],
  sortableColumns: ['createdAt'],
  searchableColumns: ['resource', 'statusCode'],
  defaultSortBy: [['createdAt', 'DESC']],
  filterableColumns: {
    createdAt: [FilterOperator.EQ, FilterOperator.GTE, FilterOperator.LTE],
    resource: [FilterOperator.EQ, FilterOperator.ILIKE],
    'metadata.resource': [FilterOperator.EQ, FilterOperator.ILIKE],
    statusCode: [FilterOperator.EQ],
    userId: [FilterOperator.EQ],
    'user.email': [FilterOperator.EQ, FilterOperator.ILIKE],
    requestTimeInMillis: [FilterOperator.GTE, FilterOperator.LTE],
  },
};

@Injectable()
export class LoggerService extends DBService<Log> {
  constructor(
    @InjectRepository(Log)
    protected readonly repository: Repository<Log>,
  ) {
    super(repository, logQueryConfig);
  }

  // // override findall to include relations
  // async findAll(options: QueryOptions): Promise<any> {
  //   const query = this.repository.createQueryBuilder('log');
  //   query.leftJoinAndMapOne('log.user', User, 'user', 'log.userId = user.id');
  //   const resp = await paginate<Log>(options, query, this.queryConfig);
  //   return resp;
  // }

  async log(log: Log): Promise<void> {
    try {
      const activityLog = this.repository.create(log);
      await this.repository.save(activityLog);
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  }

  async logAsync(log: Log): Promise<void> {
   
    const activityLog = this.repository.create(log);
    // console.log('Logging activity:', log);
    // Perform the save operation asynchronously
    this.repository.save(activityLog).catch((error) => {
      console.error('Error logging activity:', error);
    });
  }
}
