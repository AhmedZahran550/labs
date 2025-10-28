import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { RequestQuotesService } from './request-quotes.service';
import { UpdateRequestQuoteDto } from './dto/update-request-quote.dto';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { APIOptions } from '@common/api.options';

@Roles(Role.ADMIN)
@Controller('request-quotes')
export class RequestQuotesController {
  constructor(private readonly requestQuotesService: RequestQuotesService) {}

  @Get()
  findAll(@Query() query: APIOptions) {
    return this.requestQuotesService.findAllPaginated(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.requestQuotesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRequestQuoteDto: UpdateRequestQuoteDto) {
    return this.requestQuotesService.update(id, { status: updateRequestQuoteDto.status });
  }
}
