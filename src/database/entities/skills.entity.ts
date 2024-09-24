import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, PrimaryColumn } from 'typeorm';
import { Mission } from './missions.entity';

@Entity()
export class Skill {
    @PrimaryColumn()
    id: string;

    @Column()
    skillName: string;

    @Column()
    category: string;

    @ManyToMany(() => Mission, mission => mission.skills)
    missions: Mission[];
}
