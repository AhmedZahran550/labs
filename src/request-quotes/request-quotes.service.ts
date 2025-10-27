import { Injectable } from '@nestjs/common';
import { CreateRequestQuoteDto } from './dto/create-request-quote.dto';
import { UpdateRequestQuoteDto } from './dto/update-request-quote.dto';
import { FirestoreService } from '@common/firestore.service';

@Injectable()
export class RequestQuotesService extends FirestoreService<CreateRequestQuoteDto, UpdateRequestQuoteDto> {
  constructor() {
    super('request-quotes');
  }
}
