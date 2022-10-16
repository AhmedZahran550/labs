import { IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @IsOptional()
  @IsString()
  id: string;

  @IsOptional()
  @IsString()
  password: string;

  @IsString()
  email: string;

  @IsOptional()
  displayName: string;

  @IsOptional()
  roles: string[];

  @IsOptional()
  customerId: string;
}
