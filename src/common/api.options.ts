import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsObject, IsOptional, IsString, Max, Min } from 'class-validator';

export type FilterOp = '<' | '<=' | '==' | '!=' | '>=' | '>' | 'array-contains';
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

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 100;

  @IsString()
  @IsOptional()
  next?: string;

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
    enabled?: boolean;
    ttlInSec?: number; // 0 means no expiration
    max?: number;
    key?: string; // default to collection name
  };

  serializeObject?: boolean;
}
