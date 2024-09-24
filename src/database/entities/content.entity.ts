import { Entity, Column } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity({ name: 'content' })
export class Content extends BaseEntity {
  constructor(partial: Partial<Content>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ type: 'jsonb', nullable: true })
  common: object;

  @Column({ type: 'jsonb', nullable: true })
  GamePlay: object;

  @Column({ type: 'jsonb', nullable: true })
  mainMenu: object;

  @Column({ type: 'jsonb', nullable: true })
  dictionary: object[];

  @Column({  nullable: true })
  version:number;
}
