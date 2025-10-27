import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RequestQuotesService } from './request-quotes.service';
import { CreateRequestQuoteDto } from './dto/create-request-quote.dto';
import { UpdateRequestQuoteDto } from './dto/update-request-quote.dto';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';

@Roles(Role.ADMIN)
@Controller('request-quotes')
export class RequestQuotesController {
  constructor(private readonly requestQuotesService: RequestQuotesService) {}

  @Get()
  findAll() {
    return this.requestQuotesService.findAll();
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
