import { Entity, PrimaryColumn, Column, OneToMany } from 'typeorm';
import { CourseSkill } from './courseSkill.entity';

@Entity()
export class Skill {
  @PrimaryColumn()
  id: string;

  @Column()
  skillName: string;

  @Column()
  category: string;

  @OneToMany(() => CourseSkill, (courseSkill) => courseSkill.skill)
  courseSkills: CourseSkill[];
}
