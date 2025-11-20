import { Column, Entity, Index, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { ExperimentOptions, ScorePerTrail, TimeRef, Weights } from '../../courses/dto/create-course.dto';
import { CourseLab } from './courseLab.entity';
import { Class } from './class.entity';
import { Ticket } from './tickets.entity';
import { StudentCourse } from './studentCourse.entity';
import { CourseClass } from './courseClass.entity';
import { CourseSkill } from './courseSkill.entity';

export enum CourseType {
  general = 'general',
  physics = 'physics',
  chemistry = 'chemistry',
  biology = 'biology',
}

export enum CourseStatus {
  ONLINE = 'online',
  DRAFT = 'draft',
}
@Index('COURSE_CLASS_IDX', ['class'])
@Index('idx_course_status_created_by', ['status', 'createdBy'])
@Entity({ name: 'course' })
export class Course extends BaseEntity {
  constructor(partial: Partial<Course>) {
    super();
    Object.assign(this, partial);
  }

  @Column()
  name: string;

  @Column({ nullable: true })
  desc: string;

  @Column()
  startDate: Date;

  @Column()
  endDate: Date;

  @Column()
  badgePercent: number;

  @Column({ type: 'json', nullable: true })
  weights: Weights;

  @Column({
    type: 'enum',
    enum: CourseType,
    nullable: true,
  })
  type: CourseType;

  @Column({ default: 'course' })
  courseType: string;

  @Column({
    type: 'enum',
    enum: CourseStatus,
    default: CourseStatus.ONLINE,
  })
  status: CourseStatus;

  @Column({ nullable: true })
  numberOfLabs: number;

  @Column({ type: 'json', nullable: true })
  scorePerTrail: ScorePerTrail;

  @Column({ type: 'json' })
  timeRef: TimeRef;

  @Column({ type: 'json', nullable: true })
  experimentOptions: ExperimentOptions;

  @OneToMany(() => CourseClass, (courseClass) => courseClass.course)
  courseClasses: CourseClass[]; // Add this property

  @ManyToOne(() => Class, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'classId' })
  class: Class;

  // OneToMany relationship with the StudentCourse entity
  @OneToMany(() => StudentCourse, (studentCourse) => studentCourse.course)
  users: StudentCourse[];

  @OneToMany(() => CourseLab, (courseLab) => courseLab.course, {
    onDelete: 'CASCADE',
  })
  courseLabs: CourseLab[];

  @OneToMany(() => Ticket, (ticket) => ticket.course)
  tickets: Ticket[];

  @OneToMany(() => CourseSkill, (courseSkill) => courseSkill.course, { cascade: true })
  courseSkills: CourseSkill[];
}
