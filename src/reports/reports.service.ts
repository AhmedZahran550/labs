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

  async findOne(id: string): Promise<CreateReportDto> {
    const queryDoc = await this.queriesService.findOne(id);
    if (queryDoc) {
      console.log('before', queryDoc.sql);
      let query = queryDoc.sql;
      if (queryDoc.variables) {
        query = this.build(queryDoc.sql, queryDoc.variables);
      }
      // console.log(query);
      const bigqueryClient = new BigQuery();
      const [rows] = await bigqueryClient.query({
        query,
      });
      return rows;
    }
  }

  build(query: string, filters: QueryFilter[]) {
    const filtersString: string[] = [];
    filters.forEach((filter) => {
      filtersString.push(
        `JSON_VALUE(JSON_EXTRACT(DATA, '$.${filter.path}')) LIKE '${filter.value}'`,
      );
    });
    return query.replace('{{variables}}', filtersString.join('AND'));
  }
}
