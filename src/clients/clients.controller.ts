import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseInterceptors } from '@nestjs/common';
import { Role } from '../auth/auth.model';
import { Public, Roles } from '../auth/decorator';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { Cacheable } from '@decorators/cache.decorator';

@Controller('clients')
@Roles(Role.ADMIN)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  @Cacheable({ key: 'clients:all', ttl: 60 * 60 * 24 })
  findAll() {
    return this.clientsService.findAllEntities();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.INSTRUCTOR, Role.LEARNER)
  @Cacheable({ key: 'clients:{{id}}', ttl: 60 * 60 * 24 })
  findOne(@Param('id') id: string) {
    return this.clientsService.findOne(id);
  }

  // @Post()
  // create(@Body() createClientDto: CreateClientDto) {
  //   return this.clientsService.create(createClientDto);
  // }

  // @Put(':id')
  // put(@Param('id') id: string, @Body() createClientDto: CreateClientDto) {
  //   return this.clientsService.create({ ...createClientDto,id });
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateClientDto: UpdateClientDto) {
  //   return this.clientsService.update(id, { ...updateClientDto });
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.clientsService.remove(id);
  // }
}
