// src/missions/missions.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { MissionAction } from 'src/database/entities/missionActions.entity';
import { Mission } from 'src/database/entities/missions.entity';
import { Skill } from 'src/database/entities/skills.entity';
import { ActionSkill } from 'src/database/entities/actionSkills.entity';
import { ActionDto } from 'src/missions/dto/create-mission-action.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { UpdateActionSkillsDto } from './dto/update-action-skill.dto';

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
    const mission = await this.missionRepository.findOne({ where: { id: missionId } });

    if (!mission) {
      throw new NotFoundException(`Mission with ID "${missionId}" not found`);
    }

    // Collect unique skill IDs required by all actions
    const skillIds = [...new Set(actions.flatMap((action) => action.skills.map((skill) => skill.skillId)))];

    // Fetch all skills needed in a single query
    const skills = await this.skillRepository.find({
      where: { id: In(skillIds) },
    });

    // Create a map for easy access to each skill by ID
    const skillMap = new Map(skills.map((skill) => [skill.id, skill]));

    const savedActions = [];
    const actionSkills = [];

    // First, create and save each MissionAction to ensure each has an ID
    for (const actionData of actions) {
      const newAction = this.missionActionRepository.create({
        code: actionData.code,
        description: actionData.description,
        mission,
      });
      const savedAction = await this.missionActionRepository.save(newAction);
      savedActions.push(savedAction);

      // Then create ActionSkills associated with each saved MissionAction
      for (const skillData of actionData.skills) {
        const skill = skillMap.get(skillData.skillId);

        if (!skill) {
          throw new NotFoundException(`Skill with ID "${skillData.skillId}" not found`);
        }

        const actionSkill = this.actionSkillRepository.create({
          missionAction: savedAction, // Associate with the saved MissionAction
          skill,
          weight: skillData.weight,
        });
        actionSkills.push(actionSkill);
      }
    }

    // Bulk insert all ActionSkills
    await this.actionSkillRepository.save(actionSkills);

    return savedActions;
  }

  async updateActionSkills(missionActionId: string, updateSkillsDto: UpdateActionSkillsDto) {
    const { skillsToAdd = [], skillsToRemove = [] } = updateSkillsDto;

    // Prepare add and remove operations as promises
    const addSkillsPromise =
      skillsToAdd.length > 0
        ? this.actionSkillRepository.save(
            skillsToAdd.map((skillData) =>
              this.actionSkillRepository.create({
                missionAction: { id: missionActionId }, // Reference MissionAction by ID
                skill: { id: skillData.skillId }, // Reference Skill by ID
                weight: skillData.weight,
              }),
            ),
          )
        : Promise.resolve();

    const removeSkillsPromise =
      skillsToRemove.length > 0
        ? this.actionSkillRepository.delete({
            missionAction: { id: missionActionId },
            skill: { id: In(skillsToRemove) },
          })
        : Promise.resolve();

    // Execute add and remove operations in parallel
    try {
      await Promise.all([addSkillsPromise, removeSkillsPromise]);
    } catch (error) {
      throw error; // Re-throw any database or unique constraint errors
    }

    // Fetch and return updated ActionSkills with related Skill entities
    const updatedSkills = await this.actionSkillRepository.find({
      where: { missionAction: { id: missionActionId } },
      relations: ['skill'],
    });

    return { missionActionId, skills: updatedSkills };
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
