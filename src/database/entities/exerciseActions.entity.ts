import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { User } from './user.entity';
import { BaseIDEntity } from './base-id.entity';
import { Exercise } from './exercise.entity';
import { MissionAction } from './missionActions.entity';
import { Mission } from './missions.entity';

@Entity({ name: 'exercise_action' })
export class ExerciseAction extends BaseIDEntity {
  // Foreign key reference to the Exercise entity
  @ManyToOne(() => Exercise, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;

  // Foreign key reference to the MissionOption entity
  @ManyToOne(() => MissionAction, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'missionAction_id' })
  missionAction: MissionAction;
}
