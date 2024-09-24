import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';

class Version {
  @Column()
  hard: string;

  @Column({ nullable: true })
  soft?: string;
}

class Installer {
  @Column()
  fileName: string;

  @Column({ nullable: true })
  upgradeUrl?: string;

  @Column({ nullable: true })
  pkgUrl?: string;
}

@Entity({ name: 'clients' })
export class Client extends BaseEntity {
  constructor(partial: Partial<Client>) {
    super();
    Object.assign(this, partial);
  }

  @Column((type) => Version)
  version: Version;

  @Column((type) => Installer)
  installer: Installer;
}
