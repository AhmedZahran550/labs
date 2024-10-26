import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { User } from './user.entity';
import { BaseIDEntity } from './base-id.entity';
import { Exercise } from './exercise.entity';
import { MissionAction } from './missionActions.entity';
import { Mission } from './missions.entity';

export enum MissionStatus {
  START = 'start_mission',
  END = 'end_mission',
  ADD_ACTION = 'add_action',
}

@Entity({ name: 'exercise_action' })
export class ExerciseAction extends BaseIDEntity {
  // Store the action status using the enum
  @Column({
    type: 'enum',
    enum: MissionStatus,
  })
  status: MissionStatus;
  // Foreign key reference to the Exercise entity
  @ManyToOne(() => Exercise, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;

  // Foreign key reference to the MissionOption entity
  @ManyToOne(() => MissionAction, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'missionAction_id' })
  missionAction: MissionAction;

  // Foreign key reference to the Mission entity
  @ManyToOne(() => Mission, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mission_id' })
  mission: Mission;
}
