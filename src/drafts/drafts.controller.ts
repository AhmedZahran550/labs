import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { Role } from 'src/auth/auth.model';
import { AuthUser, Roles } from 'src/auth/decorator';
import { UserDto } from 'src/common/models/user.model';
import { DraftsService } from './drafts.service';
import { CreateDraftDto } from './dto/create-draft.dto';
import { UpdateDraftDto } from './dto/update-draft.dto';

@Roles(Role.ADMIN)
@Controller('drafts')
export class DraftsController {
  constructor(private readonly draftsService: DraftsService) {}

  @Post()
  create(@Body() createDraftDto: CreateDraftDto) {
    return this.draftsService.create(createDraftDto);
  }

  @Get()
  findAll() {
    return this.draftsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.draftsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDraftDto: UpdateDraftDto) {
    return this.draftsService.update(id, { ...updateDraftDto });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.draftsService.remove(id);
  }

  @Post(':id/status')
  @Roles(Role.MANAGER, Role.ADMIN)
  updateStatus(
    @Param('id') id: string,
    @Body() updateDraftDto: UpdateDraftDto,
    @AuthUser() user: UserDto,
  ) {
    return this.draftsService.updateStatus(id, updateDraftDto, user);
  }
}
