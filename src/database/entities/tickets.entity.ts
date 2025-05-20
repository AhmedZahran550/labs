import { Entity, Column, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { BaseEntity } from './base.entity';
import { Message } from './ticketMessage.entity';
import { Course } from './course.entity';

export enum TicketType {
  AUTH = 'AUTH',
  SIMULATION = 'SIMULATION',
  CONTENT = 'CONTENT',
  COURSE = 'COURSE',
  GRADING = 'GRADING',
  NEW = 'NEW',
  OTHER = 'OTHER',
}

export enum TicketStatus {
  OPEN = 'open',
  RESOLVED = 'resolved',
  ESCALATED = 'escalated',
}

export enum TicketPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

@Entity({ name: 'tickets' })
@Index('MESSAGE_TICKET_IDX', ['messages'])
@Index('MESSAGE_USER_IDX', ['user'])
export class Ticket extends BaseEntity {
  constructor(partial: Partial<Ticket>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ type: 'enum', enum: TicketType })
  type: TicketType;

  @Column()
  description: string;

  @Column()
  subject: string;

  @ManyToOne(() => Course, (course) => course.tickets, { nullable: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course?: Course;

  @Column({ nullable: true, type: 'jsonb' })
  attachment?: {
    url: string;
  };

  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'enum', enum: TicketStatus, default: TicketStatus.OPEN })
  status: TicketStatus;

  @Column({ type: 'enum', enum: TicketPriority })
  priority: TicketPriority;

  @OneToMany(() => Message, (message) => message.ticket, { eager: true, onDelete: 'CASCADE' })
  messages: Message[];
}
