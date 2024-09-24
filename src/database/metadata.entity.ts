import { CreateDateColumn, DeleteDateColumn, UpdateDateColumn } from 'typeorm';

export class Metadata {
  @CreateDateColumn()
  createdAt?: Date;
  @UpdateDateColumn({ nullable: true })
  updatedAt?: Date;
  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;

  constructor(partial: Partial<Metadata>) {
    Object.assign(this, partial);
  }
}
