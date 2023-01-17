import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';

const FEEDBACKS = 'feedbacks';
@Injectable()
export class FeedbacksService extends FirestoreService<
  CreateFeedbackDto,
  UpdateFeedbackDto
> {
  constructor() {
    super(FEEDBACKS);
  }
}
