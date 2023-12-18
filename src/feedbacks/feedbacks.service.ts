import { FirestoreService } from '@common/firestore.service';
import { Inject, Injectable } from '@nestjs/common';
import { CreateFeedbackDto, FeedbacksQuery } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { CACHE_MANAGER, CacheStore } from '@nestjs/cache-manager';
import { PageDto, Page } from '../common/paging/page.dto';

const FEEDBACKS = 'feedbacks';
export const QUERIES_CACHE_TTL = 1000 * 60 * 60; // in milliseconds
@Injectable()
export class FeedbacksService extends FirestoreService<
  CreateFeedbackDto,
  UpdateFeedbackDto
> {
  constructor(@Inject(CACHE_MANAGER) cacheManager: CacheStore) {
    super(FEEDBACKS, cacheManager);
  }

  async findAllPaginated(
    paging?: FeedbacksQuery,
  ): Promise<Page<CreateFeedbackDto>> {
    const options = {
      filters: [],
    };
    if (paging.type) {
      options.filters.push({ field: 'type', value: paging.type });
    }
    if (paging.customerId) {
      options.filters.push({
        field: 'user.customer.id',
        value: paging.customerId,
      });
    }
    return await super.findAllPaginated(paging, {
      ...options,
      cache: {
        key: `${this.collectionName}${paging?.limit ?? ''}${
          paging?.next ?? ''
        }${paging?.type ?? ''}${paging?.customerId ?? ''}`,
      },
    });
  }
}
