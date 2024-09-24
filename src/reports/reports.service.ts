import { APIOptions } from '@common/api.options';
import { FirestoreService } from '@common/firestore.service';
import { BigQuery } from '@google-cloud/bigquery';
import { Injectable } from '@nestjs/common';
import { QueriesService } from 'src/queries/queries.service';
import { CreateQueryDto } from '../queries/dto/create-query.dto';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { QueryEntity } from 'src/database/entities/query.entity';

type QueryFilter = {
  path: string;
  value: unknown;
};
const REPORTS = 'reports';
@Injectable()
export class ReportsService extends FirestoreService<
  CreateReportDto,
  UpdateReportDto
> {
  constructor(private queriesService: QueriesService) {
    super(REPORTS);
  }

  async generateData(id: string, options: APIOptions) {
    try {
      const queryDoc = await this.queriesService.findOne(id);

      if (queryDoc) {
        const query = this.buildQuery(queryDoc, options);
        const bigqueryClient = new BigQuery();
        const [rows] = await bigqueryClient.query({
          query,
        });
        return rows;
      }
    } catch (error) {
      throw error;
    }
  }

  buildQuery(query: QueryEntity, options: APIOptions) {
    const customerId = options.filters?.find((f) => f.field === 'customerId');
    let newQuery =
      customerId?.value !== 'all'
        ? query.sql.replace(
            new RegExp(`'{{WHERE}}'`, 'g'),
            query.where?.join(' ') ?? '',
          )
        : query.sql.replace(new RegExp(`'{{WHERE}}'`, 'g'), '');
    for (const filter of options?.filters) {
      const regex = new RegExp(`{{${filter.field}}}`, 'g');
      newQuery = newQuery.replace(regex, filter.value as string);
    }
    return newQuery;
  }
}
