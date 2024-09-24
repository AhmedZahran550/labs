import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { KitsService } from './kits.service';
import { CreateKitDto } from './dto/create-kit.dto';
import { UpdateKitDto } from './dto/update-kit.dto';
import { AuthUser, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { UserDto } from '@common/models/user.model';
import { Paginate, PaginateQuery } from 'nestjs-paginate';

@Controller('kits')
@Roles(Role.ADMIN)
export class KitsController {
  constructor(private readonly kitsService: KitsService) {}

  @Post()
  create(@Body() createKitDto: CreateKitDto , @AuthUser()user:UserDto) {
    const kit  = {
      ...createKitDto,
      createdBy:user.id
    }
    return this.kitsService.create(kit);
  }

  @Post('bulk')
  addBulk(@Body() kits: CreateKitDto[], @AuthUser()user:UserDto) {
    return this.kitsService.addBulk(kits , user.id);
  }

  @Get()
  findAll(@Paginate() query: PaginateQuery) {
    return this.kitsService.findAll({...query,enableCache:true});
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kitsService.findOne(id,{enableCache:true});
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateKitDto: UpdateKitDto) {
    return this.kitsService.update(id, { ...updateKitDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.kitsService.delete(id);
  }
}
