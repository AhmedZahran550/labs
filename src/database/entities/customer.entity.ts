import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Unique,
  DeleteDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { User } from './user.entity';
import { BaseEntity } from './base.entity';
import { Experiment } from '../../experiments/entities/experiment.entity';
import { Lab } from './lab.entity';
import { Class } from './class.entity';
import { Max, Min } from 'class-validator';
import { Question } from './questions.entity';
import { Kit } from './kit.entity';
import { Subscription } from './subscription.entity';

export enum CustomerType {
  UNIVERSITY = 'UNIVERSITY',
  SCHOOL = 'SCHOOL',
  GOVERNMENT = 'GOVERNMENT',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  OTHER = 'OTHER',
}
export const CUSTOMER_EMAIL_IDX = 'customer_email_idx';

@Entity({ name: 'customer' })
export class Customer extends BaseEntity {
  constructor(partial: Partial<Customer>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ unique: true })
  name: string;

  @Column({ nullable: true })
  logo_url: string;

  @Column({ nullable: true })
  vCode: string;

  @Column({ nullable: true })
  requestedBy: string;

  @Column({ nullable: true, type: 'jsonb' })
  experimentOptions?: Partial<Experiment>;

  @Column({ nullable: true, type: 'jsonb' })
  customerOptions?: Partial<Experiment>;

  @Column({ default: 1 })
  maxConcurrentUsers: number;

  @Column({ default: 1 })
  maxUsers: number;

  @Column({ default: 2 })
  @Min(1)
  @Max(4)
  numberOfTerms: number;

  @Column({ default: 1 })
  maxConcurrentSessionsPerUser: number;

  @Column({ default: false })
  allowConcurrentLogin: boolean;

  @Column()
  country: string;

  @Column({ nullable: true })
  email: string;

  @Column({ default: false, nullable: true })
  disabled: boolean;

  @Column({ nullable: true })
  phoneNumber: string;

  @Column({ name: 'expire_at', nullable: true, type: 'timestamp' })
  expireAt: Date;

  @Column({
    type: 'enum',
    enum: CustomerType,
    nullable: true,
  })
  type: CustomerType;

  //   // ManyToMany relationship with the Lab entity
  @ManyToMany(() => Lab, (lab: Lab) => lab.customers, { onDelete: 'CASCADE' })
  @JoinTable({ name: 'customer_lab' })
  labs: Lab[];

  //   // OneToMany relationship with the Group entity
  @OneToMany(() => Class, (group) => group.customer, { onDelete: 'CASCADE' })
  classes: Class[];

  //   // OneToMany relationship with the User entity
  @OneToMany(() => User, (user) => user.customer)
  users: User[];

  // OneToMany relationship with the Question entity
  @OneToMany(() => Question, (question) => question.customer, { onDelete: 'CASCADE' })
  questions: Question[];

  @OneToMany(() => Kit, (kit) => kit.customer)
  kits: Kit[];

  @OneToMany(() => Subscription, (subscription) => subscription.customer, { onDelete: 'CASCADE' })
  subscriptions: Subscription[];
}
