import { Injectable } from '@nestjs/common';
import { CreateRequestQuoteDto } from './dto/create-request-quote.dto';
import { UpdateRequestQuoteDto } from './dto/update-request-quote.dto';
import { FirestoreService } from '@common/firestore.service';
import { APIOptions } from '@common/api.options';
import { PageDto, Page } from '@common/paging/page.dto';

@Injectable()
export class RequestQuotesService extends FirestoreService<CreateRequestQuoteDto, UpdateRequestQuoteDto> {
  constructor() {
    super('request-quotes');
  }

  findAllPaginated(options: APIOptions): Promise<Page<CreateRequestQuoteDto>> {
    const { limit, next, ...restOptions } = options;
    const paging: PageDto = {
      limit,
      next,
    };
    return super.findAllPaginated(paging, restOptions);
  }
}
