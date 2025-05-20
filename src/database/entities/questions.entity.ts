import { Column, Entity, Index, JoinColumn, JoinTable, ManyToMany, ManyToOne } from 'typeorm';
import { Customer } from './customer.entity';
import { BaseEntity } from './base.entity';
import { PostQuizQuestion, PostAnswer } from '../../experiments/entities/experiment.entity';
import { Lab } from './lab.entity';
import { CourseLab } from './courseLab.entity';

@Entity({ name: 'questions' })
@Index('QUESTION_CUSTOMER_IDX', ['customer'])
@Index('QUESTION_LAB_IDX', ['lab'])
export class Question extends BaseEntity {
  constructor(partial: Partial<Question>) {
    super();
    Object.assign(this, partial);
  }

  @Column()
  phase: string;

  @Column()
  type: string;

  @Column({ type: 'jsonb' })
  question: PostQuizQuestion;

  @Column({ type: 'jsonb', nullable: true })
  graphLabel?: { x: string; y: string };  // New label column

  @Column({ type: 'jsonb' })
  answers: PostAnswer;

  //   // ManyToOne relationship with the Customer entity
  @ManyToOne(() => Customer, (customer) => customer.questions, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @ManyToOne(() => Lab, (lab) => lab.questions, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lab_id' })
  lab: Lab;

  
  @ManyToMany(() => CourseLab, (courseLab: CourseLab) => courseLab.questions, { onDelete: 'CASCADE' })
  @JoinTable({ name: 'course_lab_questions' })
  courseLabs: CourseLab[];

}