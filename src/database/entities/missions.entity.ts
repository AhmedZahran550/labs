import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable, PrimaryColumn } from 'typeorm';
import { Skill } from './skills.entity';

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

    @ManyToMany(() => Skill, skill => skill.missions)
    @JoinTable({ name: 'mission_skills' })
    skills: Skill[];
}
