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
import { ActionDto, CreateMissionActionsDto } from 'src/missions/dto/create-mission-action.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { Roles } from 'src/auth/decorator';
import { Role } from 'src/auth/auth.model';
import { UpdateActionSkillsDto } from './dto/update-action-skill.dto';

@Controller('missions/:missionId/actions')
@Roles(Role.ADMIN)
export class MissionsController {
  constructor(private readonly missionsService: MissionsService) {}

  @Post('/bulk')
  async addMissionActions(@Param('missionId') missionId: string, @Body() actions: ActionDto[]) {
    try {
      const newActions = await this.missionsService.addMissionActions(missionId, actions);
      return newActions;
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('An error occurred while adding mission actions.');
    }
  }

  @Post(':actionId/skills/bulk')
  async updateActionSkills(@Param('actionId') actionId: string, @Body() updateSkillsDto: UpdateActionSkillsDto) {
    try {
      const updatedAction = await this.missionsService.updateActionSkills(actionId, updateSkillsDto);
      return updatedAction;
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('An error occurred while updating action skills.');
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
