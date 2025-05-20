import { Entity, ManyToOne, PrimaryGeneratedColumn, JoinColumn, Index } from 'typeorm';
import { Course } from './course.entity';
import { Skill } from './skills.entity';
import { BaseIDEntity } from './base-id.entity';

@Entity('course_skill')
@Index('Course_SKILL_SKILL_IDX', ['skill'])
@Index('Course_SKILL_COURSE_IDX', ['course'])
export class CourseSkill extends BaseIDEntity {
  @ManyToOne(() => Course, (course) => course.courseSkills, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => Skill, (skill) => skill.courseSkills, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'skill_id' })
  skill: Skill;
}
