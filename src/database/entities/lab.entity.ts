import { Column, Entity, ManyToMany, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { CourseLab } from './courseLab.entity';
import { Customer } from './customer.entity';
import { Experiment } from '../../experiments/entities/experiment.entity';
import { Question } from './questions.entity';
import { LearningSystem } from 'src/experiments/dto/create-experiment.dto';
import { Steps } from './steps.entity';
import { Surveys } from './surveys.entity';
import { Feedback } from './feedback.entity';
import { Exercise } from './exercise.entity';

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

export enum Status {
  online = 'online',
  offline = 'offline',
  draft = 'draft',
}

// TODO refactor this type to a shared location
export type TimeRef = Experiment['timeRef'];

@Entity({ name: 'lab' })
export class Lab extends BaseEntity {
  constructor(partial: Partial<Lab>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ unique: true })
  key: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  app: string;

  @Column({ default: false })
  disabled: boolean;

  @Column({
    type: 'enum',
    enum: LabSubject,
    nullable: true,
  })
  subject: LabSubject;

  @Column({
    type: 'enum',
    enum: LabType,
    nullable: true,
  })
  type: LabType;

  @Column({
    type: 'enum',
    enum: Status,
    default: Status.online,
  })
  contentStatus: Status;

  @Column({
    type: 'enum',
    enum: Status,
    default: Status.online,
  })
  gameStatus: Status;

  @Column({ type: 'jsonb', nullable: true })
  learningSystem: LearningSystem[];

  @Column({ type: 'jsonb', nullable: true })
  timeRef: TimeRef;

  @Column({ type: 'jsonb', nullable: true })
  content: Partial<Experiment>;

  //   // ManyToMany relationship with the Customer entity
  @ManyToMany(() => Customer, (customer: Customer) => customer.labs, { onDelete: 'CASCADE' })
  customers: Customer[];

  //   // ManyToMany relationship with the Course entity
  @OneToMany(() => CourseLab, (courseLab) => courseLab.lab, {
    onDelete: 'CASCADE',
  })
  courseLabs: CourseLab[];

  // OneToMany relationship with the Question entity
  @OneToMany(() => Question, (question) => question.lab, {
    onDelete: 'CASCADE',
  })
  questions: Question[];

  // OneToMany relationship with the Question entity
  @OneToMany(() => Steps, (step) => step.lab, {
    onDelete: 'CASCADE',
  })
  steps: Steps[];


  @OneToMany(() => Surveys, (survey) => survey.experiment, {
    onDelete: 'CASCADE',
  })
  surveys: Surveys[];

  @OneToMany(() => Feedback, (feedback) => feedback.experiment, {
    onDelete: 'CASCADE',
  })
  feedbacks: Feedback[];

}
