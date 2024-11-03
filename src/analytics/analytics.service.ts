import { FirestoreService } from '@common/firestore.service';
import { Injectable } from '@nestjs/common';
import { CreateAnalyticsDto } from './dto/create-analytics.dto';
import { UpdateAnalyticsDto } from './dto/update-analytics.dto';

const ANALYTICS_COLLECTION_NAME = 'analytics';
@Injectable()
export class AnalyticsService extends FirestoreService<CreateAnalyticsDto, UpdateAnalyticsDto> {
  constructor() {
    super(ANALYTICS_COLLECTION_NAME);
  }

  async filteredBatchCreate(dtoList: CreateAnalyticsDto[]) {
    // Filter out 'login' records
    const filteredDtoList = dtoList.filter((dto) => dto.name !== 'login');

    if (filteredDtoList.length === 0) {
      console.log('No valid analytics records to insert.');
      return { message: 'No valid analytics records to insert.' };
    }

    // Serialize the filtered list using JSON.stringify and JSON.parse
    const sanitizedDtoList = JSON.parse(JSON.stringify(filteredDtoList));

    // Call FirestoreService's batchCreate method with the sanitized list
    return await this.batchCreate(sanitizedDtoList);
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
