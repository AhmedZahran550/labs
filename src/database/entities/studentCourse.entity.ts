import { Entity, Column, ManyToOne, JoinColumn, PrimaryGeneratedColumn, Index, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Course } from './course.entity';
import { BaseEntity } from './base.entity';
import { BaseIDEntity } from './base-id.entity';
import { Exercise } from './exercise.entity';
import { CourseClass } from './courseClass.entity';
import { UserClass } from './userClass.entity';
const KEY_IDX = 'student_course_key_idx';
@Entity({ name: 'student_course' })
@Index(KEY_IDX, ['user.id', 'course.id'], { unique: true })
@Index('student_course_user_class_idx', ['userClass'])
export class StudentCourse extends BaseIDEntity {
  constructor(partial: Partial<StudentCourse>) {
    super();
    Object.assign(this, partial);
  }

  @ManyToOne(() => User, (user) => user.courses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Course, (course) => course.users, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => CourseClass, (courseClass) => courseClass.studentCourses, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'course_class_id' })
  courseClass: CourseClass;

  @ManyToOne(() => UserClass, { nullable: true, onDelete: 'CASCADE' })  // New relation with UserClass
  @JoinColumn({ name: 'user_class_id' })  // Foreign key column in the student_course table
  userClass: UserClass;

  @OneToMany(() => Exercise, (E) => E.studentCourse, { nullable: true })
  exercises: Exercise[];
  // Add any other fields you need for this join entity
}
