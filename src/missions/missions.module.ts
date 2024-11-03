import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MissionsService } from './missions.service';
import { MissionsController } from './missionActions.controller';
import { Mission } from 'src/database/entities/missions.entity';
import { MissionAction } from '../database/entities/missionActions.entity';
import { Skill } from '../database/entities/skills.entity';
import { ActionSkill } from '../database/entities/actionSkills.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Mission, MissionAction, Skill, ActionSkill])],
  controllers: [MissionsController],
  providers: [MissionsService],
})
export class MissionsModule {}
