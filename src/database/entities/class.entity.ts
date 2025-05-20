import { Column, Entity, Index, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany } from 'typeorm';
import { Customer } from './customer.entity';
import { User } from './user.entity';
import { BaseEntity } from './base.entity';
import { Course } from './course.entity';
import { CourseClass } from './courseClass.entity';
import { UserClass } from './userClass.entity';

@Index('CLASS_CUSTOMER_IDX', ['customer'])
@Entity({ name: 'class' })
export class Class extends BaseEntity {
  constructor(partial: Partial<Class>) {
    super();
    Object.assign(this, partial);
  }

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  term: number;

  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true }) 
  year: number;

  //   // ManyToOne relationship with the Customer entity
  @ManyToOne(() => Customer, (customer) => customer.classes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @OneToMany(() => UserClass, (userClass) => userClass.class)
  userClasses: UserClass[];

  @OneToMany(() => CourseClass, (courseClass) => courseClass.class)
  courseClasses: CourseClass[]; // Add this property
}
