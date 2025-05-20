import { Column, Entity, Index, JoinColumn, ManyToMany, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { CourseLab } from './courseLab.entity';
import { Customer } from './customer.entity';
import { Experiment } from '../../experiments/entities/experiment.entity';
import { Question } from './questions.entity';
import { LearningSystem } from 'src/experiments/dto/create-experiment.dto';
import { Steps } from './steps.entity';
import { Surveys } from './surveys.entity';
import { Lab } from './lab.entity';
import { User } from './user.entity';


export enum FeedbackType {
    Bug = 'bug',
    COMMENT = 'comment',
    RATING = 'rating',
  }
  
  @Entity({ name: 'feedback' })
  @Index('FEEDBACK_USER_IDX', ['user'])
  @Index('FEEDBACK_EXPERIMENT_IDX', ['experiment'])
  export class Feedback extends BaseEntity {
    constructor(partial: Partial<Feedback>) {
      super();
      Object.assign(this, partial);
    }
    @Column({
      type: 'enum',
      enum: FeedbackType,
    })
    type: FeedbackType;
  
    @Column()
    feedback: string;
  
    @Column({ nullable: true })
    rate: number;
  

    @Column({nullable:true})
    sessionId: string;

    @ManyToOne(() => User, {eager: true })
    @JoinColumn({ name: 'user_id' })
    user: User;
  
    // ManyToOne relationship with the Lab entity
    @ManyToOne(() => Lab, (lab) => lab.feedbacks, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'lab_id' })
    experiment: Lab;
  }