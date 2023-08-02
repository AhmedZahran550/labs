import { Transform } from 'class-transformer';
import { IsArray, IsBoolean, IsOptional } from 'class-validator';

export type FilterOp = '<' | '<=' | '==' | '!=' | '>=' | '>';
//   | 'array-contains'
//   | 'in'
//   | 'not-in'
//   | 'array-contains-any';

export interface Sort {
  direction: 'asc' | 'desc';
  field: string;
}
export interface Filter {
  field: string;
  value: any;
  operation?: FilterOp;
}

export class APIOptions {
  @IsOptional()
  sort?: Sort[];

  @IsOptional()
  @IsBoolean()
  @Transform((params) => {
    return params?.value === 'true';
  })
  perCustomer: Boolean;

  @IsOptional()
  paging?: {
    page: number;
    size: number;
  };
  @IsOptional()
  @IsArray()
  @Transform((params) => {
    return params.value.split(',').map((item) => {
      const arr2 = item.split(':');
      return { field: arr2[0], value: arr2[1] };
    });
  })
  filters?: Filter[];

  @IsOptional()
  cache?: {
    enabled: boolean;
    ttlInMillis?: number; // 0 means no expiration
    max?: number;
    key?: string; // default to collection name
  };
}
