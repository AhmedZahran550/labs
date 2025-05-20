import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

@Entity({ name: 'log' })
@Index('LOG_USER_IDX', ['user'])
export class Log extends BaseEntity{

  @ManyToOne(() => User, (user) => user.logs, { onDelete: 'CASCADE' ,nullable:true})
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  url?: string;
  @Column({ nullable: true })
  resource?: string;

  @Column()
  method: string;

  @Column({nullable:true})
  sessionId?: string;

  @Column({ name: 'status_code', nullable: true })
  statusCode?: string;

  @Column({ name: 'req_body', nullable: true })
  reqBody?: string;

  @Column({ name: 'user_agent', nullable: true })
  userAgent?: string;

  @Column({ nullable: true, type: 'jsonb' })
  error?: string;

  @Column()
  clientIp: string;

  @Column({ name: 'request_time_in_millis', nullable: true })
  requestTimeInMillis?: number;

 
}
