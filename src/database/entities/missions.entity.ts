import { Entity, PrimaryColumn, Column, OneToMany } from 'typeorm';
import { MissionAction } from './missionActions.entity';

@Entity()
export class Mission {
  @PrimaryColumn()
  id: string;

  @Column()
  name: string;

  @Column()
  scope: string;

  @Column({ nullable: true, default: true })
  isActive: boolean;

  @Column()
  type: string;

  // New column for experiments (array of strings)
  @Column('text', { array: true, nullable: true })
  experiments: string[];

  // One mission can have multiple actions
  @OneToMany(() => MissionAction, (action) => action.mission, { cascade: true })
  actions: MissionAction[];
}
