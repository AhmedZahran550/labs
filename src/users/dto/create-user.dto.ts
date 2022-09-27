import { IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @IsOptional()
  id: string;

  @IsString()
  email: string;

  @IsOptional()
  displayName: string;

  @IsOptional()
  roles: string[];

  @IsOptional()
  customerId: string;
}
