import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateLeaderboardDto } from './dto/create-leaderboard.dto';
import { UpdateLeaderboardDto } from './dto/update-leaderboard.dto';
import { FirestoreService } from '../common/firestore.service';
import { ScoresService } from 'src/scores/scores.service';
import { APIOptions, Filter } from '@common/api.options';
import { LeaderboardLevel, leaderboardQueryDto, LeaderboardSortBy } from './dto/query-leaderboard.dto';

const CLASSES = 'leaderboards';
export class LeaderboardsService {
  constructor(private readonly scoresService: ScoresService) {}

  findAll(dto?: leaderboardQueryDto) {
    let sortBy =
      dto.sortBy === LeaderboardSortBy.total ? 'score.total' : 'score.skills.' + LeaderboardSortBy[dto.sortBy];
    const filters: Filter[] = [{ field: 'lab.id', value: dto.exp }];

    if (dto.level === LeaderboardLevel.country) {
      filters.push({ field: 'user.country.code', value: dto?.user?.country?.code });
    } else if (dto.level === LeaderboardLevel.school) {
      filters.push({ field: 'user.customer.id', value: dto?.user?.customer?.id });
    } else {
      filters.push({ field: 'course.id', value: dto.courseId });
    }

    if (dto.mode) {
      filters.push({ field: 'excercise.mode', value: dto.mode });
    }

    return this.scoresService.findAll({
      filters,
      sort: [{ field: sortBy, direction: 'desc' }],
    });
  }
}
