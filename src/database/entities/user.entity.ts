import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { BaseEntity } from './base.entity';
import { Gender, UserPolicy } from '../../auth/dto/create-user.dto';
import { Customer } from './customer.entity';
import { Role } from '../../common/models/role.model';
import { Surveys } from './surveys.entity';
import { Feedback } from './feedback.entity';
import { Notification } from './notification.entity';
import { KitActivation } from './kit_activations.entity';
import { StudentCourse } from './studentCourse.entity';
import { UserClass } from './userClass.entity';
import { Log } from './log.entity';
import { Session } from './sessions.entity';
import { Ticket } from './tickets.entity';

export const USER_EMAIL_IDX = 'user_email_idx';

@Entity({ name: 'user' })
@Index('USER_CUSTOMER_IDX', ['customer'])
export class User extends BaseEntity {
  constructor(partial: Partial<User>) {
    super();
    Object.assign(this, partial);
  }

  @Column()
  @Unique(USER_EMAIL_IDX, ['email'])
  email: string;

  @Column({ nullable: true, default: false })
  emailVerified: boolean;

  @Column()
  firstName: string;

  @Column({ nullable: true })
  middleName?: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  birthDate: Date;

  @Column({ nullable: true })
  grade: string;

  @Column({ default: Gender.male, nullable: true })
  gender: Gender;

  @Column({ nullable: true, default: false })
  disabled: boolean;

  @Column({ nullable: true, default: false })
  locked: boolean;

  @Column({
    type: 'enum',
    enum: Role,
    array: true,
    nullable: true,
    default: [Role.USER],
  })
  roles: Role[];

  @Column({
    type: 'enum',
    enum: Role,
    nullable: true,
    default: Role.LEARNER,
  })
  type: Role;

  @Column({ nullable: true, default: true })
  showPrivacyApproval: boolean;

  @Column({ nullable: true, default: true })
  setNewPassword: boolean;

  @Column({ name: 'expire_at', type: 'double precision', nullable: true })
  expireAt: number;

  // @Column({type: 'json',nullable:true})
  // policies: UserPolicy[];

  @OneToMany(() => UserClass, (userClass) => userClass.user)
  userClasses: UserClass[];

  // OneToMany relationship with the StudentCourse entity
  @OneToMany(() => StudentCourse, (studentCourse) => studentCourse.user)
  courses: StudentCourse[];

  // ManyToOne relationship with the Customer entity
  @ManyToOne(() => Customer, (customer) => customer.users, { cascade: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @OneToMany(() => Surveys, (survey) => survey.user, {
    onDelete: 'CASCADE',
  })
  surveys: Surveys[];

  @OneToMany(() => Feedback, (feedback) => feedback.user, {
    onDelete: 'CASCADE',
  })
  feedbacks: Feedback[];
  @OneToMany(() => Notification, (notification) => notification.user, {
    onDelete: 'CASCADE',
  })
  notification: Notification[];

  @OneToMany(() => KitActivation, (kitActivation) => kitActivation.user, {
    onDelete: 'CASCADE',
  })
  kitActivations: KitActivation[];

  @OneToMany(() => Log, (log) => log.user, {
    onDelete: 'CASCADE',
  })
  logs: Log[];

  @OneToMany(() => Session, (session) => session.user, {
    onDelete: 'CASCADE',
  })
  sessions: Session[];

  @OneToMany(() => Ticket, (ticket) => ticket.user, {
    onDelete: 'NO ACTION',
  })
  tickets: Ticket[];
}
