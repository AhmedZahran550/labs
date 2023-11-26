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
import { Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';

@Controller('kits')
@Roles(Role.ADMIN)
export class KitsController {
  constructor(private readonly kitsService: KitsService) {}

  @Post()
  create(@Body() createKitDto: CreateKitDto) {
    return this.kitsService.create(createKitDto);
  }

  @Post('bulk')
  addBulk(@Body() kits: CreateKitDto[]) {
    return this.kitsService.addBulk(kits);
  }

  @Get()
  findAll() {
    return this.kitsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kitsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateKitDto: UpdateKitDto) {
    return this.kitsService.update(id, { ...updateKitDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.kitsService.remove(id);
  }
}
