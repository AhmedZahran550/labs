import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Customer } from './customer.entity';
import { BaseIDEntity } from './base-id.entity';

export enum SubscriptionType {
  FREE_TRIAL = 'FREE_TRIAL',
  DEMO = 'DEMO',
  FREE_PLAN = 'FREE_PLAN',
  PRO_PLAN = 'PRO_PLAN',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  NEW = 'NEW',
  EXPIRED = 'EXPIRED',
}

@Index('SUBSCRIPTION_CUSTOMER_UQ_IDX', ['customer'], {
  unique: true,
  where: `"status" = 'ACTIVE'`, // Define a partial index condition
})
@Entity({ name: 'subscription' })
export class Subscription extends BaseIDEntity {
  constructor(partial: Partial<Subscription>) {
    super();
    Object.assign(this, partial);
  }

  @Column({
    type: 'enum',
    enum: SubscriptionType,
  })
  type: SubscriptionType;

  @Column({
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.ACTIVE,
  })
  status: SubscriptionStatus;

  @Column({ name: 'start_date', type: 'timestamp' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'timestamp' })
  endDate: Date;

  @ManyToOne(() => Customer, (customer) => customer.subscriptions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;
}
