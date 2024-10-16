import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Step } from '../../experiments/entities/experiment.entity';
import { Lab } from './lab.entity';

@Entity({ name: 'steps' })
export class Steps extends BaseEntity {
  constructor(partial: Partial<Steps>) {
    super();
    Object.assign(this, partial);
  }

  @Column()
  order: number;

  @Column({ type: 'jsonb' })
  content: Step;

  @ManyToOne(() => Lab, (lab) => lab.steps, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lab_id' })
  lab: Lab;
}
