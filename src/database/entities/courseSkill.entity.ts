import { Entity, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from 'typeorm';
import { Course } from './course.entity';
import { Skill } from './skills.entity';
import { BaseIDEntity } from './base-id.entity';

@Entity('course_skill')
export class CourseSkill extends BaseIDEntity {
  @ManyToOne(() => Course, (course) => course.courseSkills, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => Skill, (skill) => skill.courseSkills, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'skill_id' })
  skill: Skill;
}
