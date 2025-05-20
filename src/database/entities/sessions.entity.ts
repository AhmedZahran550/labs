import {
    Entity,
    Column,
    ManyToOne,
    JoinColumn,
    Index,
  } from 'typeorm';
  import { User } from './user.entity';
import { BaseEntity } from './base.entity';
  
  @Entity({ name: 'session' })  // Maps the entity to the "session" table
  @Index('SESSION_USER_IDX', ['user']) // Creates an index on the "user" column
  export class Session extends BaseEntity  {
  
    @Column()
    signInIp: string;
  
    @Column()
    userAgent: string;
  
    @Column({
      type: 'timestamptz', 
      default: () => 'CURRENT_TIMESTAMP',
    })
    lastActiveDate : Date;

    @ManyToOne(() => User, (user) => user.sessions)
    @JoinColumn({ name: 'user_id'})
    user: User;
  
  }
  