import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Ticket } from './tickets.entity';
import { BaseEntity } from './base.entity';

@Entity({ name: 'tickets_message' })
@Index('MESSAGE_USER_IDX', ['user'])
@Index('MESSAGE_TICKET_IDX', ['ticket'])
export class Message extends BaseEntity {
  constructor(partial: Partial<Message>) {
    super();
    Object.assign(this, partial);
  }

  @Column()
  content: string;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Ticket, ticket => ticket.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ticket_id' })
  ticket: Ticket;

}
