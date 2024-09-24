import { Controller, Get, Post, Body, Param, UseInterceptors } from '@nestjs/common';
import { ContentService } from './content.service';
import { CreateContentDto } from './dto/create-content.dto';
import { AuthUser, Public, Roles } from '../auth/decorator';
import { Role } from '../auth/auth.model';
import { CreateContentDtoV2 } from './dto/create-content.dtoV2';
import { UserDto } from '@common/models/user.model';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';

@Controller('content')
@Roles(Role.ADMIN)
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Post(':id')
  create(
    @Param('id') id: string,
    @Body() createContentDto: CreateContentDto | CreateContentDtoV2,
    @AuthUser()user:UserDto
  ) {
    return this.contentService.set({ ...createContentDto,id ,createdBy:user.id} as any );
  }

  @Get(':id')
  @Public()
  findOne(@Param('id') id: string) {
    return this.contentService.findOne(id,{enableCache:true,ttl:3600*24});
  }
  
}
