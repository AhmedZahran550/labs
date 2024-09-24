import { Entity, Column, ManyToOne, OneToMany, JoinColumn, PrimaryGeneratedColumn, Index } from 'typeorm';
import { Course } from './course.entity';
import { Class } from './class.entity';
import { BaseIDEntity } from './base-id.entity';
import { StudentCourse } from './studentCourse.entity';
const KEY_IDX = 'course_class_key_idx';

@Entity({ name: 'course_class' })
@Index(KEY_IDX, ['course.id', 'class.id'], { unique: true })
export class CourseClass extends BaseIDEntity {
  constructor(partial: Partial<CourseClass>) {
    super();
    Object.assign(this, partial);
  }

  @ManyToOne(() => Course, (course) => course.courseClasses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => Class, (classEntity) => classEntity.courseClasses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'class_id' })
  class: Class;

  @OneToMany(() => StudentCourse, (studentCourse) => studentCourse.courseClass)
  studentCourses: StudentCourse[];
}
