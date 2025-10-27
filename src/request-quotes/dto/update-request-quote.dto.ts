import { PartialType } from '@nestjs/mapped-types';
import { CreateRequestQuoteDto } from './create-request-quote.dto';

export class UpdateRequestQuoteDto extends PartialType(CreateRequestQuoteDto) {}
