import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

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

  @Transform((params) => {
    return params.value === 'true';
  })
  @IsOptional()
  @IsBoolean()
  unity: boolean;
}
