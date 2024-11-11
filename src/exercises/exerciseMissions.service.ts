import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';
import { ExerciseAction } from 'src/database/entities/exerciseActions.entity';
import { Mission } from 'src/database/entities/missions.entity'; // Import Mission entity
import { MissionAction } from 'src/database/entities/missionActions.entity'; // Import MissionAction entity
import { ActionSkill } from 'src/database/entities/actionSkills.entity';
import { UserDto } from '@common/models/user.model';
import { CreateMissionActionDto } from './dto/create-mission-action.dto';

@Injectable()
export class MissionActionsService {
  constructor(
    @InjectRepository(ExerciseAction)
    private readonly exerciseActionRepository: Repository<ExerciseAction>,

    @InjectRepository(Mission)
    private readonly missionRepository: Repository<Mission>, // Inject Mission repository

    @InjectRepository(MissionAction)
    private readonly missionActionRepository: Repository<MissionAction>, // Inject MissionAction repository

    @InjectRepository(ActionSkill)
    private readonly actionSkillRepository: Repository<ActionSkill>,
  ) {}

  // Create or update mission action based on the DTO
  async createMissionAction(createMissionActionDto: CreateMissionActionDto, exerciseId: string, user: UserDto) {
    const { missionId, status, action } = createMissionActionDto;

    // Validate required fields
    if (!missionId || !status) {
      throw new BadRequestException('Mission ID and status are required.');
    }

    // Step 1: Verify if the mission exists
    const mission = await this.missionRepository.findOne({ where: { id: missionId } });
    if (!mission) {
      throw new NotFoundException(`Mission with ID '${missionId}' not found.`);
    }

    let missionAction = null;

    // Step 2: Fetch MissionAction based on the status
    if (status === 'start_mission' || status === 'end_mission') {
      // Fetch the MissionAction with the specified missionId and status code
      missionAction = await this.missionActionRepository.findOne({
        where: { mission: { id: missionId }, code: status },
      });
      if (!missionAction) {
        throw new NotFoundException(`Mission action with status '${status}' not found for mission ID '${missionId}'.`);
      }
    } else if (status === 'add_action' && action?.id) {
      // If the status is add_action, look for the specific action by ID
      missionAction = await this.missionActionRepository.findOne({ where: { code: action.id } });
      if (!missionAction) {
        throw new NotFoundException(`Mission action with ID '${action.id}' not found.`);
      }
    } else {
      throw new BadRequestException('Invalid status or missing action ID for add_action.');
    }

    // Step 3: Create a new ExerciseAction record
    const exerciseAction = this.exerciseActionRepository.create({
      exercise: { id: exerciseId },
      missionAction: missionAction ? { id: missionAction.id } : null,
      createdBy: user.id,
    });

    // Save and return the new record
    return await this.exerciseActionRepository.save(exerciseAction);
  }

  // async getSkillsSummaryByExercise(exerciseId: string) {
  //   // Step 1: Get all ExerciseAction records for the given exercise that have a missionAction
  //   const exerciseActions = await this.exerciseActionRepository.find({
  //     where: { exercise: { id: exerciseId }, missionAction: Not(null) },
  //     relations: ['missionAction'], // Include missionAction relation
  //   });
  //   console.log(exerciseActions);

  //   // Step 2: Extract all missionAction IDs from the exercise actions
  //   const missionActionIds = exerciseActions.map((action) => action.missionAction.id);

  //   if (missionActionIds.length === 0) {
  //     throw new NotFoundException('No mission actions found for the given exercise.');
  //   }

  //   // Step 3: Get the skills and their weights from the ActionSkill table
  //   const actionSkills = await this.actionSkillRepository.find({
  //     where: { missionOption: { id: In(missionActionIds) } },
  //     relations: ['skill'], // Include skill relation
  //   });
  //   console.log(actionSkills);

  //   // Step 4: Aggregate the skills and their total weights
  //   const skillSummary = actionSkills.reduce(
  //     (acc, actionSkill) => {
  //       const skillId = actionSkill.skill.id;
  //       const weight = actionSkill.weight;

  //       if (!acc[skillId]) {
  //         acc[skillId] = { skillName: actionSkill.skill.skillName, totalWeight: 0 };
  //       }

  //       acc[skillId].totalWeight += weight;

  //       return acc;
  //     },
  //     {} as Record<string, { skillName: string; totalWeight: number }>,
  //   );

  //   // Step 5: Convert the summary object into an array (if needed)
  //   return Object.values(skillSummary);
  // }
}
