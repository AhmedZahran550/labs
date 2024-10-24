import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { MissionAction } from './missionActions.entity';
import { Skill } from './skills.entity';

@Entity('action_skill')
export class ActionSkill {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Many-to-one relation with MissionOption
  @ManyToOne(() => MissionAction, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'missionAction_id' }) // Specify the foreign key column
  missionOption: MissionAction;

  // Many-to-one relation with Skill
  @ManyToOne(() => Skill, { eager: true, nullable: false }) // Eagerly load Skill relation
  @JoinColumn({ name: 'skill_id' }) // Specify the foreign key column
  skill: Skill;

  @Column({ type: 'float', default: 1 }) // Weight column
  weight: number;
}
