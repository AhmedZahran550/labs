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

  @Column()
  type: string;

  // One mission can have multiple actions
  @OneToMany(() => MissionAction, (action) => action.mission, { cascade: true })
  actions: MissionAction[];
}
