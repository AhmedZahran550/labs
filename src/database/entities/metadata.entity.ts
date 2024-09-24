import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryColumn,
  BaseEntity as TypeOrmBaseEntity,
  UpdateDateColumn,
} from 'typeorm';

export abstract class MetadataEntity extends TypeOrmBaseEntity {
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
