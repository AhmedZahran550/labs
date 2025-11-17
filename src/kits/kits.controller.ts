import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { KitsService } from './kits.service';
import { CreateKitDto } from './dto/create-kit.dto';
import { UpdateKitDto } from './dto/update-kit.dto';
import { AuthUser, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { UserDto } from '@common/models/user.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { Cacheable, CacheEvict } from '@decorators/cache.decorator';
import { QueryOptions } from 'src/database/query-options';

@Controller('kits')
@Roles(Role.ADMIN)
export class KitsController {
  constructor(private readonly kitsService: KitsService) {}

  @Post()
  @CacheEvict('kits:all')
  create(@Body() createKitDto: CreateKitDto, @AuthUser() user: UserDto) {
    const kit = {
      ...createKitDto,
      createdBy: user.id,
    };
    return this.kitsService.create(kit);
  }

  @Post('bulk')
  @CacheEvict('kits:all')
  addBulk(@Body() kits: CreateKitDto[], @AuthUser() user: UserDto) {
    return this.kitsService.addBulk(kits, user.id);
  }

  @Get()
  @Cacheable({ key: 'kits:all', ttl: 3600 })
  findAll(@Paginate() query: QueryOptions) {
    return this.kitsService.findAll(query);
  }

  @Get(':id')
  @Cacheable({ key: 'kits:{{id}}', ttl: 3600 })
  findOne(@Param('id') id: string) {
    return this.kitsService.findOne(id);
  }

  @Patch(':id')
  @CacheEvict('kits:{{id}} , kits:all')
  update(@Param('id') id: string, @Body() updateKitDto: UpdateKitDto) {
    return this.kitsService.update(id, { ...updateKitDto });
  }

  @Delete(':id')
  @CacheEvict('kits:{{id}} , kits:all')
  remove(@Param('id') id: string) {
    return this.kitsService.delete(id);
  }
}
