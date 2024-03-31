import { Injectable } from '@nestjs/common';
import { BigQuery } from '@google-cloud/bigquery';


export interface QueryFilter {
    field: string;
    value: any;
  }

@Injectable()
export class BigQueryService<T = Object> {
  private bigQuery: BigQuery;

  constructor() {
    this.bigQuery = new BigQuery();
  }

  async search(query: string) {
    const [rows] = await this.bigQuery.query(query);
    // console.log(rows)
    return await rows.map(this.mapper);
    // return rows;
  }

  mapper(row: any) {
    return row as T
  }
}