import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ComponentsService } from './components.service';
import { CreateComponentDto } from './dto/create-component.dto';
import { UpdateComponentDto } from './dto/update-component.dto';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';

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
  findAll(@Paginate() query: PaginateQuery) {
    return this.componentsService.findAll({...query,enableCache:true,ttl:3600*24});
  }

  @Get(':id')
  @Roles(Role.LEARNER, Role.INSTRUCTOR, Role.ADMIN)
  findOne(@Param('id') id: string) {
    return this.componentsService.findOne(id,{enableCache:true,ttl:3600*24});
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateComponentDto: UpdateComponentDto,
  ) {
    return this.componentsService.update(id, { ...updateComponentDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.componentsService.delete(id);
  }
}
