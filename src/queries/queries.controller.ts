import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { Roles } from 'src/auth/decorator';
import { CreateQueryDto } from './dto/create-query.dto';
import { UpdateQueryDto } from './dto/update-query.dto';
import { QueriesService } from './queries.service';

@Controller('queries')
@Roles(Role.ADMIN)
export class QueriesController {
  constructor(private readonly queriesService: QueriesService) {}

  @Post()
  create(@Body() createQueryDto: CreateQueryDto) {
    return this.queriesService.create(createQueryDto);
  }

  @Get()
  findAll() {
    return this.queriesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.queriesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateQueryDto: UpdateQueryDto) {
    return this.queriesService.update(id, { ...updateQueryDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.queriesService.remove(id);
  }
}
