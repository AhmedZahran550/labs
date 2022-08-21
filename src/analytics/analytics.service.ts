import { Injectable } from '@nestjs/common';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';
import { UpdateAnalyticsDto } from './dto/update-analytics.dto';
import { firestore, Timestamp } from '../firebase';

const ANALYTICS_COLLECTION_NAME = 'analytics';
@Injectable()
export class AnalyticsService {
  collection = firestore.collection(ANALYTICS_COLLECTION_NAME);

  async create(createAnalyticsDto: CreateAnalyticsDto) {
    const timestamp = Timestamp.now();
    try {
      await this.collection.doc().create({
        ...JSON.parse(JSON.stringify(createAnalyticsDto)),
        timestamp,
      });
    } catch (error) {
      console.error(error);
    }
  }
}
