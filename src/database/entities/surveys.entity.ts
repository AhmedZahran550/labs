import { Column, Entity, Index, JoinColumn, JoinTable, ManyToMany, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Lab } from './lab.entity';
import { User } from './user.entity';
import { SurveyAnswer } from '../../surveys/dto/create-answers.dto';

@Entity({ name: 'survey' })
@Index('SURVEY_EXPERIMENT_IDX', ['experiment'])
@Index('SURVEY_USER_IDX', ['user'])
export class Surveys extends BaseEntity {
  constructor(partial: Partial<Surveys>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ type: 'jsonb' })
  answers: SurveyAnswer;

  @Column({nullable:true})
  sessionId: string;

  @ManyToOne(() => User, {eager: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Lab, (lab) => lab.surveys, { nullable: true, onDelete: 'SET NULL'  })
  @JoinColumn({ name: 'lab_id' })
  experiment: Lab;
}
