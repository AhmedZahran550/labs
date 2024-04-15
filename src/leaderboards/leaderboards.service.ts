import { Injectable } from '@nestjs/common';
import { BigQueryService, QueryFilter } from 'src/database/big-query.service';
import { LeaderboardLevel, LeaderboardSortBy, leaderboardQueryDto } from './dto/query-leaderboard.dto';
import { CustomersService } from 'src/customers/customers.service';
@Injectable()
export class LeaderboardsService extends BigQueryService {
  constructor(private customersService: CustomersService) {
    super();
  }
  async findAll(dto?: leaderboardQueryDto) {
    try {
      let sortBy = dto.sortBy ?? LeaderboardSortBy.TOTAL;

      const filters: QueryFilter[] = [];
      if (dto.exp) {
        filters.push({ field: 'expId', value: dto.exp });
      }

      if (dto.level === LeaderboardLevel.COUNTRY) {
        const customer = await this.customersService.findOne(dto.user.customer.id);
        filters.push({ field: 'country', value: customer.country });
      } else if (dto.level === LeaderboardLevel.SCHOOL) {
        filters.push({ field: 'customerId', value: dto?.user?.customer?.id });
      } else if (dto.level === LeaderboardLevel.COURSE) {
        filters.push({ field: 'courseId', value: dto.courseId });
      }

      if (dto.mode) {
        filters.push({ field: 'mode', value: dto.mode });
      }

      let query = `select * from siminds_ds.leaderboard where 1=1 `;
      if (filters && filters.length > 0) {
        query += 'AND ' + filters.map((filter) => `${filter.field}='${filter.value}'`).join(' AND ');
      }
      query += ' ORDER BY ' + sortBy + ' DESC ';
      query += ' LIMIT 1000';

      console.log({ query });
      const response = await this.search(query);
      return response;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  mapper(row: any, index?: number) {
    return {
      id: row.scoreId,
      userId: row.userId,
      rank: index + 1,
      name: row.firstName + ' ' + row.lastName,
      country: row.country,
      mode: row.mode,
      score: {
        total: row.total,
        skills: {
          criticalThinking: row.criticalThinking,
          exploration: row.exploration,
          timeManagement: row.timeManagement,
          dataAnalysis: row.dataAnalysis,
          technicalSkills: row.technicalSkills,
          appliedLearning: row.appliedLearning,
          discipline: row.discipline,
          problemSolvingAndCoding: row.problemSolvingAndCoding,
        },
      },
    };
  }
}
