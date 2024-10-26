import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Mission } from './missions.entity';

@Entity('mission_action')
export class MissionAction {
  // New id column with UUID generation
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Unique code for this option
  @Column({ unique: true })
  code: string;

  @Column()
  description: string; // Brief description of the option

  // Each option belongs to a mission
  @ManyToOne(() => Mission, (mission) => mission.actions, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mission_id' }) // Maps to mission_id column in DB
  mission: Mission;
}
