import { FirestoreService } from '@common/firestore.service';
import { Inject, Injectable } from '@nestjs/common';
import { CreateFeedbackDto, FeedbacksQuery } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { PageDto, Page } from '../common/paging/page.dto';
import { Feedback } from 'src/database/entities/feedback.entity';
import { DBService } from 'src/database/db.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueryConfig } from 'src/database/query-options';
import { FilterOperator } from 'nestjs-paginate';

const Feedbacks_PAGINATION_CONFIG: QueryConfig<Feedback> = {
  sortableColumns: ['createdAt'],
  defaultSortBy: [['createdAt', 'ASC']],
  relations: ['user', 'experiment'],
  loadEagerRelations: true,
  filterableColumns: { type: [FilterOperator.EQ, FilterOperator.IN], rate: [FilterOperator.BTW, FilterOperator.GTE] },
  select: [
    'id',
    'createdBy',
    'createdAt',
    'deletedAt',
    'type',
    'rate',
    'feedback',
    'sessionId',
    'experiment.id',
    'user.id',
  ],
};
export const QUERIES_CACHE_TTL = 1000 * 60 * 60; // in milliseconds
@Injectable()
export class FeedbacksService extends DBService<Feedback, CreateFeedbackDto, UpdateFeedbackDto> {
  constructor(
    @InjectRepository(Feedback)
    private feedbacksRepository: Repository<Feedback>,
    @Inject(CACHE_MANAGER)cacheManger:CacheStore
  ) {
    super(feedbacksRepository, Feedbacks_PAGINATION_CONFIG,cacheManger,3600);
  }
}
