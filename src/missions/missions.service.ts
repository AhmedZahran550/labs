// src/missions/missions.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MissionAction } from 'src/database/entities/missionActions.entity';
import { Mission } from 'src/database/entities/missions.entity';
import { Skill } from 'src/database/entities/skills.entity';
import { ActionSkill } from 'src/database/entities/actionSkills.entity';
import { ActionDto } from 'src/missions/dto/create-mission-action.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';

@Injectable()
export class MissionsService {
  constructor(
    @InjectRepository(MissionAction)
    private readonly missionActionRepository: Repository<MissionAction>,
    @InjectRepository(Mission)
    private readonly missionRepository: Repository<Mission>,
    @InjectRepository(Skill)
    private readonly skillRepository: Repository<Skill>,
    @InjectRepository(ActionSkill)
    private readonly actionSkillRepository: Repository<ActionSkill>,
  ) {}

  async addMissionActions(missionId: string, actions: ActionDto[]) {
    // Step 1: Find the mission using the provided ID
    const mission = await this.missionRepository.findOne({ where: { id: missionId } });

    if (!mission) {
      throw new NotFoundException(`Mission with ID "${missionId}" not found`);
    }

    const newActions = [];

    // Step 2: Create and save actions for the mission
    for (const actionData of actions) {
      const newAction = this.missionActionRepository.create({
        code: actionData.code,
        description: actionData.description,
        mission,
      });
      await this.missionActionRepository.save(newAction);

      // Step 3: Create and save related skills for each action
      for (const skillData of actionData.skills) {
        const skill = await this.skillRepository.findOne({ where: { id: skillData.skillId } });

        if (!skill) {
          throw new NotFoundException(`Skill with ID "${skillData.skillId}" not found`);
        }

        const actionSkill = this.actionSkillRepository.create({
          missionAction: newAction,
          skill,
          weight: skillData.weight,
        });

        await this.actionSkillRepository.save(actionSkill);
      }

      newActions.push(newAction);
    }

    return newActions;
  }

  findAll() {
    return `This action returns all missions`;
  }

  findOne(id: number) {
    return `This action returns a #${id} mission`;
  }

  update(id: number, updateMissionDto: UpdateMissionDto) {
    return `This action updates a #${id} mission`;
  }

  remove(id: number) {
    return `This action removes a #${id} mission`;
  }
}
