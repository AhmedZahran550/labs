import { Body, Controller, Delete, Get, Param, Patch, Post, UseInterceptors } from '@nestjs/common';
import { ComponentsService } from './components.service';
import { CreateComponentDto } from './dto/create-component.dto';
import { UpdateComponentDto } from './dto/update-component.dto';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Cacheable, CacheEvict } from '@decorators/cache.decorator';
import { QueryOptions } from 'src/database/query-options';

@Controller('components')
@Roles(Role.ADMIN)
export class ComponentsController {
  constructor(private readonly componentsService: ComponentsService) {}

  @Post()
  create(@Body() createComponentDto: CreateComponentDto) {
    return this.componentsService.create(createComponentDto);
  }

  @Get()
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  @Cacheable({ key: 'components:all', ttl: 3600 * 24 })
  findAll(@Paginate() query: QueryOptions) {
    return this.componentsService.findAll(query);
  }

  @Get(':id')
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  @Cacheable({ key: 'components:{{id}}', ttl: 3600 * 24 })
  findOne(@Param('id') id: string) {
    return this.componentsService.findOne(id);
  }

  @Patch(':id')
  @CacheEvict('components:all', 'components:{{id}}')
  update(@Param('id') id: string, @Body() updateComponentDto: UpdateComponentDto) {
    return this.componentsService.update(id, { ...updateComponentDto });
  }

  @Delete(':id')
  @CacheEvict('components:all', 'components:{{id}}')
  remove(@Param('id') id: string) {
    return this.componentsService.delete(id);
  }
}
