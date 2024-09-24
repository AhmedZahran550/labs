import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { BaseEntity } from './base.entity';

interface Filter {
  path: string;
  value: any;
}

@Entity({ name: 'queries' })
export class QueryEntity extends BaseEntity {
  constructor(partial: Partial<QueryEntity>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ nullable: false })
  sql: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  category: string;

  @Column({ nullable: true })
  graphType: string;

  @Column({ type: 'simple-array', nullable: true })
  WHERE: string[];
  
  @Column({ type: 'simple-array', nullable: true })
  where: string[];

  @Column({ type: 'jsonb', nullable: true })
  variables: Filter[];

  @Column({ type: 'jsonb', nullable: true })
  groups: string[];
}
