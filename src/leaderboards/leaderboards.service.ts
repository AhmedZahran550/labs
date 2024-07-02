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
      else if (dto.level === LeaderboardLevel.GLOBAL) {
      }

      if (dto.mode) {
        filters.push({ field: 'mode', value: dto.mode });
      }

      let query = `select * from siminds_ds.leaderboard WHERE 1=1 `;
      let queryRegion = `SELECT leaderboard.* FROM siminds_ds.leaderboard `;
      if (dto.level === LeaderboardLevel.REGION) {
        const customer = await this.customersService.findOne(dto.user.customer.id);
        // Add join with customers table if region filter is present
        queryRegion += `WHERE country IN ( SELECT country_name FROM siminds_ds.country_region_mapping WHERE region_name = ( SELECT region_name FROM siminds_ds.country_region_mapping WHERE country_name = '${customer.country}')) `;
      }
      if (filters && filters.length > 0) {
        if (dto.level === LeaderboardLevel.REGION) {
          queryRegion += 'AND ' + filters.map((filter) => `${filter.field}='${filter.value}'`).join(' AND ');
        } else {
          query += 'AND ' + filters.map((filter) => `${filter.field}='${filter.value}'`).join(' AND ');
        }
      }
      if (dto.level === LeaderboardLevel.REGION) {
        queryRegion += ' ORDER BY ' + sortBy + ' DESC ';
        queryRegion += ' LIMIT 1000';
      } else {
        query += ' ORDER BY ' + sortBy + ' DESC ';
        query += ' LIMIT 1000';
      }
      console.log({ query });
      console.log({ queryRegion });
      if (dto.level === LeaderboardLevel.REGION) {
        const responseRegion = await this.search(queryRegion);
        return responseRegion;
      } else {
        const response = await this.search(query);
        return response;
      }
      //return response;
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
      region: row.regionName,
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
