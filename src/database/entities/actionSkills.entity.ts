import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { MissionAction } from './missionActions.entity';
import { Skill } from './skills.entity';

const KEY_IDX = 'action_skill_key_idx';

@Entity('action_skill')
@Index(KEY_IDX, ['missionAction.id', 'skill.id'], { unique: true })
export class ActionSkill {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Many-to-one relation with MissionOption
  @ManyToOne(() => MissionAction, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'missionAction_id' }) // Specify the foreign key column
  missionAction: MissionAction;

  // Many-to-one relation with Skill
  @ManyToOne(() => Skill, { eager: true, nullable: false }) // Eagerly load Skill relation
  @JoinColumn({ name: 'skill_id' }) // Specify the foreign key column
  skill: Skill;

  @Column({ type: 'float', default: 1 }) // Weight column
  weight: number;
}
