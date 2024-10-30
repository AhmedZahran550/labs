// src/missions/missions.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { MissionsService } from './missions.service';
import { CreateMissionActionsDto } from 'src/missions/dto/create-mission-action.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';

@Controller('missions/:missionId/actions')
@Roles(Role.ADMIN)
export class MissionsController {
  constructor(private readonly missionsService: MissionsService) {}

  @Post()
  async addMissionActions(
    @Param('missionId') missionId: string,
    @Body() createMissionActionsDto: CreateMissionActionsDto,
  ) {
    try {
      const newActions = await this.missionsService.addMissionActions(missionId, createMissionActionsDto.actions);
      return newActions;
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('An error occurred while adding mission actions.');
    }
  }

  @Get()
  findAll() {
    return this.missionsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.missionsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMissionDto: UpdateMissionDto) {
    return this.missionsService.update(+id, updateMissionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.missionsService.remove(+id);
  }
}
