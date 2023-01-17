import { FirestoreService } from '@common/firestore.service';
import { BigQuery } from '@google-cloud/bigquery';
import { Injectable } from '@nestjs/common';
import { QueriesService } from 'src/queries/queries.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';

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
    console.log(queryDoc);
    if (queryDoc) {
      const bigqueryClient = new BigQuery();
      const [rows] = await bigqueryClient.query({
        query: queryDoc.sql,
      });
      return rows;
    }
  }
}
