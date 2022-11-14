import { FirebaseService } from '@common/firebase.service';
import { Injectable } from '@nestjs/common';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';

const FEEDBACKS = 'feedbacks';
@Injectable()
export class FeedbacksService extends FirebaseService<
  CreateFeedbackDto,
  UpdateFeedbackDto
> {
  constructor() {
    super(FEEDBACKS);
  }
}
