import { IsOptional } from 'class-validator';

export class ApiOptionsDto {
  @IsOptional()
  fields: string;

  @IsOptional()
  filters: string;
}
