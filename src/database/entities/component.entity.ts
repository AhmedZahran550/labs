import { Entity, Column } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity({ name: 'component' })
export class Component extends BaseEntity {
  constructor(partial: Partial<Component>) {
    super();
    Object.assign(this, partial);
  }

  @Column({ type: 'jsonb' , nullable: true})
  title: {
    en: string;
    ar: string;
  };

  @Column({nullable: true})
  name: string;

  @Column({ type: 'jsonb' , nullable: true})
  image: {
    url: string;
  };

  @Column({ type: 'jsonb' })
  summary: {
    text: {
      en: string;
      ar: string;
    };
  };

  @Column({ type: 'jsonb', nullable: true })
  dictionary?: {
    image: {
      url: string;
    };
    details?: Array<{
      description: {
        text: {
          en: string;
          ar: string;
        };
      };
      images: Array<{
        url: string;
      }>;
    }>;
  };
}
