import { Column, Entity, Index, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Course } from './course.entity';
import { Lab, TimeRef } from './lab.entity';
import { BaseIDEntity } from './base-id.entity';
import { Question } from './questions.entity';
import { Exercise } from './exercise.entity';

export enum ProgrammingType {
  smcq = 'smcq',
  frq = 'frq',
  scratch = 'scratch',
  none = 'none',
}
export enum LabType {
  experiment = 'experiment',
  project = 'project',
  application = 'application',
}

export enum LabSubject {
  physics = 'physics',
  chemistry = 'chemistry',
  biology = 'biology',
}
const COURSE_LAB_KEY_IDX = 'course_lab_key_idx';
@Entity({ name: 'course_lab' })
@Index(COURSE_LAB_KEY_IDX, ['course.id', 'lab.id'], { unique: true })
export class CourseLab extends BaseIDEntity {
  constructor(partial: Partial<CourseLab>) {
    super();
    Object.assign(this, partial);
  }

  @Column({
    type: 'enum',
    nullable: true,
    enum: LabSubject,
  })
  subject: LabSubject;

  @Column({
    type: 'enum',
    nullable: true,
    enum: LabType,
  })
  type: LabType;

  @Column()
  endDate: Date;

  @Column()
  startDate: Date;

  @ManyToOne(() => Course, (course) => course.courseLabs, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'courseId' })
  course: Course;

  @ManyToOne(() => Lab, (lab) => lab.courseLabs, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'labId' })
  lab: Lab;

  @ManyToMany(() => Question, (question: Question) => question.courseLabs, { onDelete: 'CASCADE' })
  @JoinTable({ name: 'course_lab_questions' })
  questions: Question[];

  @Column({ type: 'jsonb', nullable: true })
  timeRef: TimeRef;

  @Column({
    type: 'enum',
    nullable: true,
    enum: ProgrammingType,
  })
  programmingType: ProgrammingType;

  @OneToMany(() => Exercise, (E) => E.courseLab,{nullable:true})
  exercises: Exercise[];
}
