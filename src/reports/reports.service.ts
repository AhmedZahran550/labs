import { APIOptions } from '@common/api.options';
import { FirestoreService } from '@common/firestore.service';
import { BigQuery } from '@google-cloud/bigquery';
import { Injectable } from '@nestjs/common';
import { QueriesService } from 'src/queries/queries.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';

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
        const regex = new RegExp(`'{{WHERE}}'`, 'g');
        const perCustomer = options.filters.find(
          (f) => f.field === 'customerId',
        );
        const newQuery = perCustomer
          ? queryDoc.sql.replace(regex, queryDoc.where)
          : queryDoc.sql.replace(regex, '');
        const query = this.buildQuery(newQuery, options);
        const bigqueryClient = new BigQuery();
        const [rows] = await bigqueryClient.query({
          query,
        });
        return rows;
      }
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  buildQuery(query: string, options: APIOptions) {
    let newQuery = query;
    for (const filter of options?.filters) {
      const regex = new RegExp(`{{${filter.field}}}`, 'g');
      newQuery = newQuery.replace(regex, filter.value as string);
    }
    return newQuery;
  }
}
