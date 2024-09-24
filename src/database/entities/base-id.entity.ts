import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  BaseEntity as TypeOrmBaseEntity,
  UpdateDateColumn,
} from 'typeorm';
import { MetadataEntity } from './metadata.entity';

export abstract class BaseIDEntity extends MetadataEntity {
  // constructor(partial: Partial<BaseEntity>) {
  //   super();
  //   Object.assign(this, partial);
  // }
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    name: 'created_by',
  })
  createdBy: string;

  @CreateDateColumn({
    name: 'created_at',
  })
  createdAt?: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    nullable: true,
    select: false,
  })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
