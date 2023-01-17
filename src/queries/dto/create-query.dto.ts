import { IsNotEmpty, IsString } from 'class-validator';

export class CreateQueryDto {
  id: string;
  @IsNotEmpty()
  @IsString()
  sql: string;
}
