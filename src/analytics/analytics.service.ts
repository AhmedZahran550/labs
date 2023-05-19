import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';
import { UpdateAnalyticsDto } from './dto/update-analytics.dto';

const ANALYTICS_COLLECTION_NAME = 'analytics';
@Injectable()
export class AnalyticsService extends FirestoreService<
  CreateAnalyticsDto,
  UpdateAnalyticsDto
> {
  constructor() {
    super(ANALYTICS_COLLECTION_NAME);
  }
  // collection = firestore.collection(ANALYTICS_COLLECTION_NAME);
  // async create(createAnalyticsDto: Omit<CreateAnalyticsDto, 'id'>) {
  //   const timestamp = Timestamp.now();
  //   try {
  //     await this.collection.doc().create({
  //       ...JSON.parse(JSON.stringify(createAnalyticsDto)),
  //       timestamp,
  //     });
  //   } catch (error) {
  //     console.error(error);
  //   }
  // }
}
