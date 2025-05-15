import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './user.entity';
import {
  Application,
  DataAnalysis,
  ExcerciseItem,
  Extras,
  ScientificThinking,
  TechnicalSkills,
} from '../../exercises/dto/create-exercise.dto';
import { BaseEntity } from './base.entity';
import { CreateScoreDto } from '../../exercises/dto/create-score.dto';
import { StudentCourse } from './studentCourse.entity';
import { CourseLab } from './courseLab.entity';

@Index(' EXERCISE_STUDENT_COURSE_COURSE_LAB_CREATED_AT_IDX', ['courseLab','studentCourse','createdAt'])
@Index(' EXERCISE_STUDENT_COURSE_COURSE_LAB_IDX', ['courseLab','studentCourse'])
@Entity({ name: 'exercise' })
export class Exercise extends BaseEntity {

  @Column({ nullable: true })
  closeMode?: string;

  @Column()
  mode: string;

  @Column({ type: 'jsonb', nullable: true  })
  scientificThinking: ScientificThinking;

  @Column({ type: 'jsonb' , nullable: true })
  technicalSkills: TechnicalSkills;

  @Column({ type: 'jsonb', nullable: true  })
  codingSkills: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true  })
  application: Application;

  @Column({ type: 'jsonb', nullable: true  })
  dataAnalysis: DataAnalysis;

  @Column({ type: 'jsonb', nullable: true })
  components?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  stepCluster?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  preQuiz?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  postQuiz?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  backgroundInfo?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  hypothesis?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  measurement?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  research?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  userInputs?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  graphType?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  graphAnalysis?: ExcerciseItem;

  @Column({ type: 'jsonb', nullable: true })
  equation?: ExcerciseItem;
  
  @Column({ type: 'jsonb', nullable: true })
  extras?: Extras;

  @Column({ type: 'jsonb'})
  score: CreateScoreDto;

  @ManyToOne(() => StudentCourse, (studentCourse) => studentCourse.exercises, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'studentCourse_id' })
  studentCourse: StudentCourse;

  @ManyToOne(() => CourseLab, (courseLab) => courseLab.exercises, { onDelete: 'CASCADE' } )
  @JoinColumn({ name: 'courseLab_id' })
  courseLab: CourseLab;

  @Column({ nullable: true })
  sessionId: string;
}
