import { Column, Entity, JoinColumn, ManyToOne, ManyToMany,OneToMany, Index } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Customer } from './customer.entity';
import { User } from './user.entity';

import { KitActivation } from './kit_activations.entity';

@Entity({ name: 'kit' })
@Index('KIT_CUSTOMER_IDX', ['customer'])
export class Kit extends BaseEntity {
  constructor(partial: Partial<Kit>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ length:10,unique:true , nullable:false })
  code: string;

  @Column({ default: false })
  disabled: boolean;

  @ManyToOne(() => Customer, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;


  @OneToMany(() => KitActivation, (kitActivation) => kitActivation.user, {
    onDelete: 'CASCADE',
  })
    activations : KitActivation[];
}
