import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ContentService } from './content.service';
import { CreateContentDto } from './dto/create-content.dto';
import { Public, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { CreateContentDtoV2 } from './dto/create-content.dtoV2';

@Controller('content')
@Roles(Role.ADMIN)
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Post(':id')
  create(
    @Param('id') id: string,
    @Body() createContentDto: CreateContentDto | CreateContentDtoV2,
  ) {
    return this.contentService.set(id, { ...createContentDto });
  }

  @Get(':id')
  @Public()
  findOne(@Param('id') id: string) {
    return this.contentService.findOne(id);
  }
}
