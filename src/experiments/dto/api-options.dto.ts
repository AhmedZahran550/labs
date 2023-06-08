import { IsOptional, IsString } from 'class-validator';

export class ApiOptionsDto {
  @IsOptional()
  @IsString()
  fields: string;

  @IsOptional()
  @IsString()
  filters: string;

  @IsOptional()
  @IsString()
  courseId: string;
}
