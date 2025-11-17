import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { AuthUser, Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';
import { UserDto } from '@common/models/user.model';
import { QueryOptions } from 'src/database/query-options';

@Roles(Role.ADMIN)
@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  create(@Body() createSessionDto: CreateSessionDto, @AuthUser() user: UserDto) {
    return this.sessionsService.create({ ...createSessionDto, createdBy: user.id } as any);
  }

  @Get()
  findAll(@Paginate() query: QueryOptions) {
    return this.sessionsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sessionsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSessionDto: UpdateSessionDto) {
    return this.sessionsService.update(id, { ...updateSessionDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.sessionsService.delete(id);
  }
}
