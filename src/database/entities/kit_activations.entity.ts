import {
    Entity,
    Column,
    ManyToOne,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    JoinColumn,
    Index,
  } from 'typeorm';
  import { User } from './user.entity';
  import { Kit } from './kit.entity';
import { BaseEntity } from './base.entity';
  
  @Entity({ name: 'kit_activations' })
  @Index('KIT_ACTIVATION_USER_KIT_IDX', ['user', 'kit'])
  export class KitActivation extends BaseEntity {
    constructor(partial: Partial<Kit>) {
      super();
      Object.assign(this, partial);
    }
  
    @ManyToOne(() => User, (user) => user.kitActivations, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;
  
    @ManyToOne(() => Kit, (kit) => kit.activations, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'kit_id' })
    kit: Kit;
  
  }
  