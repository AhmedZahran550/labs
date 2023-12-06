import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateFeedbackDto, FeedbacksQuery } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { APIOptions } from '../common/api.options';
import { PageDto, Page } from '../common/paging/page.dto';

const FEEDBACKS = 'feedbacks';
@Injectable()
export class FeedbacksService extends FirestoreService<
  CreateFeedbackDto,
  UpdateFeedbackDto
> {
  constructor() {
    super(FEEDBACKS);
  }

  async findAllPaginated(
    paging?: FeedbacksQuery,
    options?: APIOptions,
  ): Promise<Page<CreateFeedbackDto>> {
    if (paging.type) {
      options.filters.push({ field: 'type', value: paging.type });
    }
    return await super.findAllPaginated(paging, options);
  }
}
