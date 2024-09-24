import { Entity, ManyToOne, JoinColumn, PrimaryGeneratedColumn, Index } from 'typeorm';
import { User } from './user.entity';
import { Class } from './class.entity';
import { BaseIDEntity } from './base-id.entity';
const KEY_IDX = 'user_class_key_idx';

@Entity({ name: 'user_class' }) // Specify the table name explicitly
@Index(KEY_IDX, ['user.id', 'class.id'], { unique: true })
export class UserClass extends BaseIDEntity {
  constructor(partial: Partial<UserClass>) {
    super();
    Object.assign(this, partial);
  }

  @ManyToOne(() => User, (user) => user.userClasses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Class, (classEntity) => classEntity.userClasses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'class_id' })
  class: Class;
}
