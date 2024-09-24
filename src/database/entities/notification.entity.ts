import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity'; // Assuming you have a User entity
import { Customer } from './customer.entity'; // Assuming you have a Customer entity

export enum NotificationStatus {
  OPENED = 'opened',
  NEW = 'new',
  // Add other statuses as needed
}

export enum NotificationType {
  TICKET_MESSAGE = 'ticket message',
  TICKET_ASSIGNMENT = 'ticket assignment',
  COURSE_ASSIGNMENT = 'course assignment',
  ANNOUNCEMENTS = 'announcements',
  COURSE_UPDATE = 'course update',
  CLASS_ASSIGNMENT = 'class assignment',
  // Add other types as needed
}

@Entity({ name: 'notification' })
export class Notification extends BaseEntity {
  constructor(partial: Partial<Notification>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ nullable: true })
  title?: string;

  @Column({ nullable: true })
  content?: string;

  @Column({
    type: 'enum',
    enum: NotificationStatus,
    default: NotificationStatus.NEW,
  })
  status: NotificationStatus;

  @Column({
    type: 'enum',
    enum: NotificationType,
    default: NotificationType.ANNOUNCEMENTS,
    nullable: true,
  })
  type: NotificationType;

  @Column({ nullable: true })
  url?: string;

  @ManyToOne(() => User, { nullable: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: User;
}
