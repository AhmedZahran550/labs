import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity()
export class Skill {
  @PrimaryColumn()
  id: string;

  @Column()
  skillName: string;

  @Column()
  category: string;
}
