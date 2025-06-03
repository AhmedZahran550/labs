import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Mission } from './missions.entity';

@Entity('mission_action')
@Index('MISSION_ACTION_MISSION_IDX', ['mission'])
export class MissionAction {
  // New id column with UUID generation
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Unique code for this option
  @Column()
  code: string;

  @Column()
  description: string; // Brief description of the option

  @Column({ nullable: true })
  content: string;

  // Each option belongs to a mission
  @ManyToOne(() => Mission, (mission) => mission.actions, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mission_id' }) // Maps to mission_id column in DB
  mission: Mission;
}
