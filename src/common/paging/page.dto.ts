import { Transform } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PageDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  @Min(1)
  @Max(100)
  readonly limit?: number = 10;

  @IsOptional()
  next: string;
}

export class Page<T> {
  items: T[];
  limit?: number;
  next?: string;
  hasMore?: boolean;

  static from<T>({ items, limit = 10, next, hasMore = false }: Page<T>) {
    const page: Page<T> = {
      items,
      limit,
      hasMore,
    };
    !!next && (page.next = next);
    return page;
  }
}
