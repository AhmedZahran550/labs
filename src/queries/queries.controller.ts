import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { CreateQueryDto } from './dto/create-query.dto';
import { UpdateQueryDto } from './dto/update-query.dto';
import { QueriesService } from './queries.service';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { UserDto } from '@common/models/user.model';
import { QueryOptions } from 'src/database/query-options';

@Controller('queries')
@Roles(Role.ADMIN)
export class QueriesController {
  constructor(private readonly queriesService: QueriesService) {}

  @Post()
  create(@Body() createQueryDto: CreateQueryDto, @AuthUser() user: UserDto) {
    return this.queriesService.create({ ...createQueryDto, createdBy: user.id } as any);
  }

  @Get()
  findAll(@Paginate() query: QueryOptions) {
    return this.queriesService.findAll(query);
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
    return this.queriesService.delete(id);
  }
}
